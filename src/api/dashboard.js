import { sdk } from '../services/sdk';
import { withMockFallback } from '../services/sdkHelpers';
import {
  mockTenantDashboard,
  mockBurndownData,
  mockVelocityData,
  mockUserStatsMap,
  mockProjectStatsMap,
  mockProjectsResponse,
} from './mockData';

export const fetchTenantDashboard = async () => {
  return withMockFallback(
    async () => {
      const raw = await sdk.tenants.getDashboard();
      const data = raw?.dashboard ?? raw;
      return {
        activeProjects: data.activeProjects ?? data.projects?.active ?? 0,
        openTasks: data.openTasks ?? data.tasks?.open ?? 0,
        overdueTasks: data.overdueTasks ?? data.tasks?.overdue ?? 0,
      };
    },
    () => mockTenantDashboard,
  );
};

export const fetchMyTasksDueToday = async (projects, userId) => {
  const today = new Date().toISOString().split('T')[0];
  return withMockFallback(
    async () => {
      const results = await Promise.all(
        projects.map(p =>
          sdk.tasks
            .listTasks(String(p.id), { assigneeId: String(userId) })
            .then(r => r.tasks ?? [])
            .catch(() => []),
        ),
      );
      return results.flat().filter(t => t.dueDate?.startsWith(today)).length;
    },
    () =>
      mockProjectsResponse.data
        .flatMap(p => p.taskList ?? [])
        .filter(t => t.dueDate === today && t.assignee === userId).length,
  );
};

export const fetchBurndown = async (projectId) => {
  return withMockFallback(
    async () => {
      const raw = await sdk.projects.getBurndown(String(projectId));
      return raw?.burndown ?? raw;
    },
    () => mockBurndownData,
  );
};

export const fetchVelocity = async (projectId) => {
  return withMockFallback(
    async () => {
      const raw = await sdk.projects.getVelocity(String(projectId));
      return raw?.velocity ?? raw;
    },
    () => mockVelocityData,
  );
};

export const fetchAllUserStats = async (users) => {
  return withMockFallback(
    async () => {
      const results = await Promise.all(
        users.map(u =>
          sdk.users.getUserStats(String(u.id)).catch(() => null),
        ),
      );
      return users.map((u, i) => {
        const raw = results[i];
        return { ...u, stats: raw?.stats ?? raw };
      });
    },
    () =>
      users.map(u => ({
        ...u,
        stats: mockUserStatsMap[u.id] ?? { totalAssigned: 0, completed: 0, overdue: 0 },
      })),
  );
};

export const fetchAllProjectStats = async (projects) => {
  return withMockFallback(
    async () => {
      const results = await Promise.all(
        projects.map(p =>
          sdk.projects.getStats(String(p.id)).catch(() => null),
        ),
      );
      return projects.map((p, i) => {
        const raw = results[i];
        return { ...p, stats: raw?.stats ?? raw };
      });
    },
    () =>
      projects.map(p => ({
        ...p,
        stats: mockProjectStatsMap[p.id] ?? { completionRate: 0 },
      })),
  );
};
