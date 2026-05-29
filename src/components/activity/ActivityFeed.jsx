import { useState, useEffect, useCallback } from 'react';
import { useSelector } from 'react-redux';
import { MessageSquare, ArrowRight, Paperclip } from 'lucide-react';
import { fetchTaskActivity } from '../../api/tasks';
import { createComment, updateComment, deleteComment } from '../../api/comments';
import { uploadAttachment, deleteAttachment } from '../../api/attachments';
import CommentItem from './CommentItem';
import AttachmentItem from './AttachmentItem';
import StatusChangeItem from './StatusChangeItem';
import CommentInput from './CommentInput';
import FileUploadButton from './FileUploadButton';

const EVENT_ICONS = {
  comment: <MessageSquare size={14} className="text-blue-500" />,
  status_change: <ArrowRight size={14} className="text-amber-500" />,
  attachment: <Paperclip size={14} className="text-green-600" />,
};

const ActivityFeed = ({ task, projectId }) => {
  const currentUser = useSelector(state => state.auth.user);
  const [entries, setEntries] = useState([]);

  // Load activity from the real API whenever the task changes
  useEffect(() => {
    let cancelled = false;
    fetchTaskActivity(task.id).then((res) => {
      if (cancelled) return;
      if (res.success) {
        setEntries([...(res.data ?? [])].sort(
          (a, b) => new Date(a.timestamp) - new Date(b.timestamp)
        ));
      } else {
        // Fall back to embedded activityLog if API fails
        setEntries([...(task.activityLog ?? [])].sort(
          (a, b) => new Date(a.timestamp) - new Date(b.timestamp)
        ));
      }
    });
    return () => { cancelled = true; };
  }, [task.id]);

  // --- Comments ---

  const reloadActivity = useCallback(async () => {
    const res = await fetchTaskActivity(task.id);
    if (res.success) {
      setEntries([...(res.data ?? [])].sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp)));
    }
  }, [task.id]);

  const handleAddComment = useCallback(async (body) => {
    const optimisticEntry = {
      id: `optimistic-${Date.now()}`,
      type: 'comment',
      timestamp: new Date().toISOString(),
      userId: currentUser.id,
      actorName: currentUser.name,
      data: { id: `opt-c-${Date.now()}`, body, edited: false },
    };
    setEntries(prev => [...prev, optimisticEntry]);

    const res = await createComment(projectId, task.id, { body, authorId: currentUser.id });
    if (res.success) {
      reloadActivity();
    } else {
      setEntries(prev => prev.filter(e => e.id !== optimisticEntry.id));
    }
  }, [projectId, task.id, currentUser, reloadActivity]);

  const handleUpdateComment = useCallback(async (entryId, commentId, newBody) => {
    setEntries(prev =>
      prev.map(e =>
        e.id === entryId
          ? { ...e, data: { ...e.data, body: newBody, edited: true } }
          : e
      )
    );
    const res = await updateComment(projectId, task.id, entryId, commentId, { body: newBody });
    if (!res.success) reloadActivity();
  }, [projectId, task.id, reloadActivity]);

  const handleDeleteComment = useCallback(async (entryId, commentId) => {
    setEntries(prev => prev.filter(e => e.id !== entryId));
    const res = await deleteComment(projectId, task.id, entryId, commentId);
    if (!res.success) reloadActivity();
  }, [projectId, task.id, reloadActivity]);

  // --- Attachments ---

  const handleUpload = useCallback(async (fileInfo) => {
    const res = await uploadAttachment(projectId, task.id, {
      ...fileInfo,
      uploadedBy: currentUser.id,
    });
    if (res.success) reloadActivity();
  }, [projectId, task.id, currentUser.id, reloadActivity]);

  const handleDeleteAttachment = useCallback(async (entryId, attachmentId) => {
    setEntries(prev => prev.filter(e => e.id !== entryId));
    const res = await deleteAttachment(projectId, task.id, entryId, attachmentId);
    if (!res.success) reloadActivity();
  }, [projectId, task.id, reloadActivity]);

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold text-text">Activity</h3>

      {/* Feed */}
      <div className="space-y-4">
        {entries.length === 0 && (
          <p className="text-xs text-foreground-muted italic">No activity yet.</p>
        )}
        {entries.map(entry => {
          const user = { id: entry.userId, name: entry.actorName ?? currentUser?.name ?? 'Unknown' };
          const icon = EVENT_ICONS[entry.type];

          return (
            <div key={entry.id} className="flex gap-2 items-start">
              {/* Type icon */}
              <div className="mt-1 flex-shrink-0">{icon}</div>

              {/* Entry body */}
              <div className="flex-1 min-w-0">
                {entry.type === 'status_change' && (
                  <StatusChangeItem entry={entry} user={user} />
                )}
                {entry.type === 'comment' && (
                  <CommentItem
                    entry={entry}
                    user={user}
                    currentUserId={currentUser.id}
                    onUpdate={handleUpdateComment}
                    onDelete={handleDeleteComment}
                  />
                )}
                {entry.type === 'attachment' && (
                  <AttachmentItem
                    entry={entry}
                    user={user}
                    currentUserId={currentUser.id}
                    onDelete={handleDeleteAttachment}
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* New comment input */}
      <CommentInput onSubmit={handleAddComment} />

      {/* Attach file */}
      <FileUploadButton onUpload={handleUpload} />
    </div>
  );
};

export default ActivityFeed;
