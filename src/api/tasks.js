import { sdk } from '../services/sdk';
import { withMockFallback, normalizeTask, normalizeProject, normalizeActivity } from '../services/sdkHelpers';
import { mockProjectsResponse } from './mockData.js';

const STATUS_TO_BACKEND = {
  backlog: 'TODO',
  todo: 'TODO',
  'in-progress': 'IN_PROGRESS',
  'in-review': 'IN_REVIEW',
  done: 'DONE',
  cancelled: 'CANCELLED',
};

const PRIORITY_TO_BACKEND = {
  Low: 'LOW',
  Medium: 'MEDIUM',
  High: 'HIGH',
  Urgent: 'URGENT',
  Critical: 'URGENT',
};

let nextActivityId = 7000;

const mockDelay = (ms = 250) => new Promise(resolve => setTimeout(resolve, ms));

// ─── Helpers shared by mock fallbacks ─────────────────────────────────────────

const findMockProject = (projectId) =>
  mockProjectsResponse.data.find(p => p.id === parseInt(projectId));

// ─── Exported functions ────────────────────────────────────────────────────────

export const fetchTasksByProject = async (projectId) => {
  return withMockFallback(
    async () => {
      const { tasks } = await sdk.tasks.listTasks(String(projectId));
      return (tasks ?? []).map(t => ({ ...normalizeTask(t), sprintId: t.sprintId ?? null }));
    },
    () => {
      const project = findMockProject(projectId);
      if (!project) throw new Error('Project not found');
      return project.taskList ?? [];
    }
  );
};

export const updateTaskStatus = async (projectId, taskId, newStatus, userId = null) => {
  return withMockFallback(
    async () => {
      const backendStatus = STATUS_TO_BACKEND[newStatus] ?? newStatus;
      const task = await sdk.tasks.updateStatus(String(taskId), backendStatus);
      return normalizeTask(task);
    },
    () => {
      const project = findMockProject(projectId);
      if (!project) throw new Error('Project not found');
      const task = project.taskList.find(t => t.id === taskId);
      if (!task) throw new Error('Task not found');

      const prevStatus = task.status;
      task.status = newStatus;

      if (!task.activityLog) task.activityLog = [];
      task.activityLog.push({
        id: `al-${nextActivityId++}`,
        type: 'status_change',
        timestamp: new Date().toISOString(),
        userId,
        data: { from: prevStatus, to: newStatus },
      });

      return task;
    }
  );
};

export const updateTask = async (projectId, taskId, updates) => {
  return withMockFallback(
    async () => {
      let task;

      // Status must use the dedicated endpoint
      if (updates.status !== undefined) {
        const backendStatus = STATUS_TO_BACKEND[updates.status] ?? 'TODO';
        task = await sdk.tasks.updateStatus(String(taskId), backendStatus);
      }

      // All other fields via regular PATCH
      const { status, ...rest } = updates;
      const hasFieldUpdates = Object.values(rest).some((v) => v !== undefined);
      if (hasFieldUpdates) {
        task = await sdk.tasks.updateTask(String(taskId), {
          title: rest.title,
          description: rest.description,
          priority: rest.priority ? (PRIORITY_TO_BACKEND[rest.priority] ?? undefined) : undefined,
          assigneeId: rest.assignee ? String(rest.assignee) : undefined,
          dueDate: rest.dueDate ? `${rest.dueDate}T00:00:00.000Z` : undefined,
          labels: rest.labels,
        });
      }

      return normalizeTask(task);
    },
    () => {
      const project = findMockProject(projectId);
      if (!project) throw new Error('Project not found');
      const task = project.taskList.find(t => t.id === taskId);
      if (!task) throw new Error('Task not found');

      const allowed = ['title', 'description', 'priority', 'assignee', 'dueDate', 'labels', 'status'];
      allowed.forEach(field => {
        if (field in updates) task[field] = updates[field];
      });

      return task;
    }
  );
};

export const createTask = async (projectId, taskData) => {
  return withMockFallback(
    async () => {
      const task = await sdk.tasks.createTask(String(projectId), {
        title: taskData.title,
        description: taskData.description,
        priority: PRIORITY_TO_BACKEND[taskData.priority] ?? 'MEDIUM',
        assigneeId: taskData.assignee ? String(taskData.assignee) : undefined,
        dueDate: taskData.dueDate ? `${taskData.dueDate}T00:00:00.000Z` : undefined,
        labels: taskData.labels,
      });
      return normalizeTask(task);
    },
    () => {
      const project = findMockProject(projectId);
      if (!project) throw new Error('Project not found');

      const maxId = Math.max(...project.taskList.map(t => t.id), 0);
      const newTask = {
        id: maxId + 1,
        title: taskData.title,
        description: taskData.description || '',
        status: taskData.status || 'backlog',
        priority: taskData.priority || 'Medium',
        assignee: taskData.assignee,
        dueDate: taskData.dueDate || '',
        labels: taskData.labels || [],
        activityLog: [],
      };
      project.taskList.push(newTask);
      return newTask;
    }
  );
};

export const deleteTask = async (projectId, taskId) => {
  return withMockFallback(
    async () => {
      await sdk.tasks.deleteTask(String(taskId));
      return { id: taskId };
    },
    () => {
      const project = findMockProject(projectId);
      if (!project) throw new Error('Project not found');
      const idx = project.taskList.findIndex(t => t.id === taskId);
      if (idx === -1) throw new Error('Task not found');
      return project.taskList.splice(idx, 1)[0];
    }
  );
};

export const fetchTaskActivity = async (taskId) => {
  return withMockFallback(
    async () => {
      const { activity } = await sdk.tasks.getActivityFeed(String(taskId));
      return (activity ?? []).map(normalizeActivity);
    },
    () => []
  );
};

export const getProjectWithMembers = async (projectId) => {
  return withMockFallback(
    async () => {
      const project = await sdk.projects.getProject(String(projectId));
      return normalizeProject(project);
    },
    () => {
      const project = findMockProject(projectId);
      if (!project) throw new Error('Project not found');
      return project;
    }
  );
};
