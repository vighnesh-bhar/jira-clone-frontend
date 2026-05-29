import { sdk } from '../services/sdk';
import { withMockFallback } from '../services/sdkHelpers';
import { mockProjectsResponse } from './mockData.js';

let nextEntryId = 8000;

const findMockTask = (projectId, taskId) => {
  const project = mockProjectsResponse.data.find(p => p.id === parseInt(projectId));
  if (!project) throw new Error('Project not found');
  const task = project.taskList.find(t => t.id === taskId);
  if (!task) throw new Error('Task not found');
  return task;
};

export const uploadAttachment = async (projectId, taskId, { fileName, fileSize, fileType, dataUrl, uploadedBy }) => {
  return withMockFallback(
    async () => {
      const res = await fetch(dataUrl);
      const blob = await res.blob();
      const formData = new FormData();
      formData.append('file', blob, fileName);
      return sdk.tasks.uploadAttachment(String(taskId), formData);
    },
    () => {
      const task = findMockTask(projectId, taskId);
      const entryId = `al-${nextEntryId++}`;
      const entry = {
        id: entryId,
        type: 'attachment',
        timestamp: new Date().toISOString(),
        userId: uploadedBy,
        data: {
          id: `att-${taskId}-${Date.now()}`,
          fileName,
          fileSize,
          fileType,
          dataUrl,
        },
      };
      task.activityLog.push(entry);
      return entry;
    }
  );
};

// attachmentId is the actual attachment UUID (entry.data.id from the activity feed).
// attachmentEntryId is the activity-log record ID used to locate the entry in mock data.
export const deleteAttachment = async (projectId, taskId, attachmentEntryId, attachmentId) => {
  return withMockFallback(
    () => sdk.tasks.deleteAttachment(String(attachmentId)),
    () => {
      const task = findMockTask(projectId, taskId);
      const idx = task.activityLog.findIndex(e => e.id === attachmentEntryId && e.type === 'attachment');
      if (idx === -1) throw new Error('Attachment not found');
      task.activityLog.splice(idx, 1);
      return null;
    }
  );
};
