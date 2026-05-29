import { sdk } from '../services/sdk';
import { withMockFallback } from '../services/sdkHelpers';
import { mockSearchResults } from './mockData';

export const searchAll = async (query) => {
  if (!query || query.trim().length < 2) {
    return { success: true, data: { results: [], total: 0 } };
  }
  return withMockFallback(
    async () => {
      const raw = await sdk.search.search(query, ['tasks', 'projects', 'users']);
      // Backend returns { query, scope, tasks: [...], projects: [...], users: [...] }
      // Map to flat results array that SearchBar expects
      const taskItems    = (raw.tasks    ?? []).map(t => ({ id: t.id, type: 'TASK',    title: t.title,       taskKey: t.taskKey ?? null, projectId: t.projectId }));
      const projectItems = (raw.projects ?? []).map(p => ({ id: p.id, type: 'PROJECT', title: p.name }));
      const userItems    = (raw.users    ?? []).map(u => ({ id: u.id, type: 'USER',    title: u.name ?? u.email }));
      const results = [...taskItems, ...projectItems, ...userItems];
      return { results, total: results.length };
    },
    () => {
      const q = query.toLowerCase();
      const results = mockSearchResults.filter((r) =>
        r.title.toLowerCase().includes(q)
      );
      return { results, total: results.length };
    }
  );
};
