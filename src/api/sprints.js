import { sdk } from '../services/sdk';
import { withMockFallback } from '../services/sdkHelpers';
import { mockProjectsResponse } from './mockData.js';

let nextSprintId = 1000;

const findMockProject = (projectId) =>
  mockProjectsResponse.data.find(p => p.id === parseInt(projectId));

const normalizeSprint = (s) => ({
  id: s.id,
  projectId: s.projectId,
  name: s.name,
  goal: s.goal ?? '',
  startDate: s.startDate ? s.startDate.split('T')[0] : '',
  endDate: s.endDate ? s.endDate.split('T')[0] : '',
  status: (s.status ?? 'planned').toLowerCase(),
  taskIds: [],
});

export const getSprints = async (projectId) => {
  return withMockFallback(
    async () => {
      const sprints = await sdk.sprints.listSprints(String(projectId));
      return (sprints ?? []).map(normalizeSprint);
    },
    () => {
      const project = findMockProject(projectId);
      if (!project) throw new Error('Project not found');
      return project.sprints ?? [];
    }
  );
};

export const createSprint = async (projectId, { name, goal, startDate, endDate }) => {
  return withMockFallback(
    async () => {
      const sprint = await sdk.sprints.createSprint(String(projectId), { name, goal, startDate, endDate });
      return normalizeSprint(sprint);
    },
    () => {
      const project = findMockProject(projectId);
      if (!project) throw new Error('Project not found');

      const sprint = {
        id: `s${projectId}-${nextSprintId++}`,
        projectId: parseInt(projectId),
        name,
        goal: goal || '',
        startDate: startDate || '',
        endDate: endDate || '',
        status: 'planned',
        taskIds: [],
      };
      project.sprints.push(sprint);
      return sprint;
    }
  );
};

export const updateSprint = async (projectId, sprintId, updates) => {
  return withMockFallback(
    () => sdk.httpClient.patch(`/api/projects/${projectId}/sprints/${sprintId}`, updates),
    () => {
      const project = findMockProject(projectId);
      if (!project) throw new Error('Project not found');
      const sprint = project.sprints.find(s => s.id === sprintId);
      if (!sprint) throw new Error('Sprint not found');

      const allowed = ['name', 'goal', 'startDate', 'endDate', 'taskIds'];
      allowed.forEach(field => {
        if (field in updates) sprint[field] = updates[field];
      });
      return sprint;
    }
  );
};

export const deleteSprint = async (projectId, sprintId) => {
  return withMockFallback(
    () => sdk.httpClient.delete(`/api/projects/${projectId}/sprints/${sprintId}`),
    () => {
      const project = findMockProject(projectId);
      if (!project) throw new Error('Project not found');
      const idx = project.sprints.findIndex(s => s.id === sprintId);
      if (idx === -1) throw new Error('Sprint not found');
      project.sprints.splice(idx, 1);
      return null;
    }
  );
};

export const startSprint = async (projectId, sprintId) => {
  return withMockFallback(
    async () => {
      await sdk.sprints.startSprint(String(sprintId));
      const all = await sdk.sprints.listSprints(String(projectId));
      const sprint = (all ?? []).find(s => String(s.id) === String(sprintId));
      return sprint ? normalizeSprint(sprint) : null;
    },
    () => {
      const project = findMockProject(projectId);
      if (!project) throw new Error('Project not found');
      const sprint = project.sprints.find(s => s.id === sprintId);
      if (!sprint) throw new Error('Sprint not found');
      sprint.status = 'active';
      return sprint;
    }
  );
};

export const completeSprint = async (projectId, sprintId, { moveToSprintId } = {}) => {
  return withMockFallback(
    async () => {
      const result = await sdk.sprints.completeSprint(String(sprintId));
      return result.sprint ? normalizeSprint(result.sprint) : null;
    },
    () => {
      const project = findMockProject(projectId);
      if (!project) throw new Error('Project not found');
      const sprint = project.sprints.find(s => s.id === sprintId);
      if (!sprint) throw new Error('Sprint not found');

      const incompleteTasks = [];
      sprint.taskIds.forEach(taskId => {
        const task = project.taskList.find(t => t.id === taskId);
        if (!task) return;
        if (task.status === 'done' || task.status === 'in-review') {
          task.status = 'done';
        } else {
          incompleteTasks.push(task);
        }
      });

      if (moveToSprintId) {
        const targetSprint = project.sprints.find(s => s.id === moveToSprintId);
        if (targetSprint) {
          incompleteTasks.forEach(task => {
            if (!targetSprint.taskIds.includes(task.id)) targetSprint.taskIds.push(task.id);
          });
        }
      } else {
        incompleteTasks.forEach(task => { task.status = 'backlog'; });
      }

      sprint.status = 'completed';
      sprint.taskIds = sprint.taskIds.filter(id => !incompleteTasks.find(t => t.id === id) || moveToSprintId);
      return sprint;
    }
  );
};

export const assignTaskToSprint = async (projectId, taskId, sprintId, fromSprintId) => {
  return withMockFallback(
    async () => {
      if (fromSprintId) {
        await sdk.sprints.removeTaskFromSprint(fromSprintId, String(taskId));
      }
      if (sprintId) {
        await sdk.sprints.addTasksToSprint(sprintId, [String(taskId)]);
      }
      return null;
    },
    () => {
      const project = findMockProject(projectId);
      if (!project) throw new Error('Project not found');

      project.sprints.forEach(s => {
        s.taskIds = s.taskIds.filter(id => id !== taskId);
      });

      if (sprintId) {
        const sprint = project.sprints.find(s => s.id === sprintId);
        if (!sprint) throw new Error('Sprint not found');
        sprint.taskIds.push(taskId);
      }
      return null;
    }
  );
};
