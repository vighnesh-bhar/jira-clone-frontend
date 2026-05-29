import { sdk } from '../services/sdk';
import { withMockFallback, normalizeProject } from '../services/sdkHelpers';
import { mockProjectsResponse, allMockUsers } from './mockData';

export const fetchProjects = async (_orgId, includeArchived = false) => {
  return withMockFallback(
    async () => {
      const res = await sdk.projects.listProjects();
      const projects = (res ?? []).map(normalizeProject);
      return includeArchived ? projects : projects.filter(p => !p.archived);
    },
    () => {
      return includeArchived
        ? mockProjectsResponse.data
        : mockProjectsResponse.data.filter(p => !p.archived);
    }
  );
};

export const createProject = async (projectPayload) => {
  return withMockFallback(
    async () => {
      const project = await sdk.projects.createProject({
        name: projectPayload.name,
        description: projectPayload.description,
        key: projectPayload.key ?? projectPayload.keyPrefix,
      });
      return normalizeProject(project);
    },
    () => {
      const newProject = {
        id: Math.max(0, ...mockProjectsResponse.data.map(p => p.id)) + 1,
        ...projectPayload,
        archived: false,
        members: [],
        labels: [],
        taskList: [],
        sprints: [],
      };
      mockProjectsResponse.data.push(newProject);
      return newProject;
    }
  );
};

export const getProjectById = async (projectId) => {
  return withMockFallback(
    async () => {
      const project = await sdk.projects.getProject(String(projectId));
      return normalizeProject(project);
    },
    () => mockProjectsResponse.data.find(p => p.id === Number(projectId)) ?? null
  );
};

export const updateProject = async (projectId, updates) => {
  return withMockFallback(
    async () => {
      await sdk.projects.updateProject(String(projectId), updates);
      const project = await sdk.projects.getProject(String(projectId));
      return normalizeProject(project);
    },
    () => {
      const project = mockProjectsResponse.data.find(p => p.id === Number(projectId));
      if (project) Object.assign(project, updates);
      return project;
    }
  );
};

export const archiveProject = async (projectId) => {
  return withMockFallback(
    async () => {
      await sdk.projects.deleteProject(String(projectId));
      return { id: projectId, archived: true };
    },
    () => {
      const project = mockProjectsResponse.data.find(p => p.id === Number(projectId));
      if (project) project.archived = true;
      return project;
    }
  );
};

export const addProjectMember = async (projectId, userId, role = 'MEMBER') => {
  return withMockFallback(
    async () => {
      const member = await sdk.projectMembers.addMember(String(projectId), String(userId), role);
      return member;
    },
    () => {
      const project = mockProjectsResponse.data.find(p => p.id === Number(projectId));
      if (project && !project.members.includes(userId)) project.members.push(userId);
      return project;
    }
  );
};

export const removeProjectMember = async (projectId, userId) => {
  return withMockFallback(
    async () => {
      await sdk.projectMembers.removeMember(String(projectId), String(userId));
      return { projectId, userId };
    },
    () => {
      const project = mockProjectsResponse.data.find(p => p.id === Number(projectId));
      if (project) project.members = project.members.filter(id => id !== userId);
      return project;
    }
  );
};

export const fetchProjectStats = async (projectId) => {
  return withMockFallback(
    async () => {
      const stats = await sdk.projects.getStats(String(projectId));
      return stats;
    },
    () => ({ completionRate: 0, totalTasks: 0, completedTasks: 0 })
  );
};

export const listProjectMembers = async (projectId) => {
  return withMockFallback(
    async () => {
      const members = await sdk.projectMembers.listMembers(String(projectId));
      return (members ?? []).map((m) => ({
        userId: m.userId ?? m.id,
        name: m.user?.displayName ?? m.user?.name ?? m.name ?? `User ${m.userId ?? m.id}`,
        email: m.user?.email ?? m.email ?? '',
        role: m.role ?? 'MEMBER',
      }));
    },
    () => {
      const project = mockProjectsResponse.data.find(p => p.id === Number(projectId));
      return (project?.members ?? []).map(id => {
        const user = allMockUsers.find(u => u.id === id);
        return { userId: id, name: user?.name ?? `User ${id}`, email: user?.email ?? '', role: 'MEMBER' };
      });
    }
  );
};
