import { sdk } from '../services/sdk';
import { withMockFallback } from '../services/sdkHelpers';
import { mockProjectsResponse } from './mockData.js';

let nextCommentEntryId = 9000;

const findMockTask = (projectId, taskId) => {
  const project = mockProjectsResponse.data.find(p => p.id === parseInt(projectId));
  if (!project) throw new Error('Project not found');
  const task = project.taskList.find(t => t.id === taskId);
  if (!task) throw new Error('Task not found');
  return task;
};

export const createComment = async (projectId, taskId, { body, authorId }) => {
  return withMockFallback(
    () => sdk.tasks.addComment(String(taskId), body),
    () => {
      const task = findMockTask(projectId, taskId);
      const entryId = `al-${nextCommentEntryId++}`;
      const entry = {
        id: entryId,
        type: 'comment',
        timestamp: new Date().toISOString(),
        userId: authorId,
        data: { id: `c-${taskId}-${Date.now()}`, body, edited: false },
      };
      task.activityLog.push(entry);
      return entry;
    }
  );
};

// commentId is the actual comment UUID (entry.data.id from the activity feed).
// commentEntryId is the activity-log record ID used to locate the entry in mock data.
export const updateComment = async (projectId, taskId, commentEntryId, commentId, { body }) => {
  return withMockFallback(
    () => sdk.tasks.updateComment(String(commentId), body),
    () => {
      const task = findMockTask(projectId, taskId);
      const entry = task.activityLog.find(e => e.id === commentEntryId && e.type === 'comment');
      if (!entry) throw new Error('Comment not found');
      entry.data.body = body;
      entry.data.edited = true;
      return entry;
    }
  );
};

export const deleteComment = async (projectId, taskId, commentEntryId, commentId) => {
  return withMockFallback(
    () => sdk.tasks.deleteComment(String(commentId)),
    () => {
      const task = findMockTask(projectId, taskId);
      const idx = task.activityLog.findIndex(e => e.id === commentEntryId && e.type === 'comment');
      if (idx === -1) throw new Error('Comment not found');
      task.activityLog.splice(idx, 1);
      return null;
    }
  );
};
