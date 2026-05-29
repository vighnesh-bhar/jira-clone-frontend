import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { ChevronDown, ChevronUp, Pencil, Trash2, Check, X } from 'lucide-react';
import UserAvatar from './UserAvatar';

const formatTime = (iso) => {
  if (!iso) return '';
  return new Date(iso).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const CommentItem = ({ entry, user, currentUserId, onUpdate, onDelete }) => {
  const [expanded, setExpanded] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editBody, setEditBody] = useState(entry.data.body);
  const [saving, setSaving] = useState(false);

  const isOwn = entry.userId === currentUserId;
  const { body, edited } = entry.data;

  const handleSave = async () => {
    if (!editBody.trim() || editBody === body) {
      setEditing(false);
      setEditBody(body);
      return;
    }
    setSaving(true);
    await onUpdate(entry.id, entry.data.id, editBody.trim());
    setSaving(false);
    setEditing(false);
  };

  const handleCancelEdit = () => {
    setEditing(false);
    setEditBody(body);
  };

  return (
    <div className="flex gap-3">
      <UserAvatar user={user} size="sm" />
      <div className="flex-1 min-w-0">
        {/* Header row */}
        <div className="flex items-center gap-2 mb-1">
          <span className="text-sm font-medium text-text">{user?.name ?? 'Unknown'}</span>
          <span className="text-xs text-foreground-muted">{formatTime(entry.timestamp)}</span>
          {edited && <span className="text-xs text-foreground-muted italic">(edited)</span>}
        </div>

        {editing ? (
          <div className="space-y-2">
            <textarea
              value={editBody}
              onChange={e => setEditBody(e.target.value)}
              className="w-full rounded border border-border px-3 py-2 text-sm resize-none focus:outline-none focus:ring-1 focus:ring-primary"
              rows={4}
              autoFocus
            />
            <div className="flex gap-2">
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-1 px-3 py-1 bg-primary text-primary-foreground rounded text-xs font-medium hover:bg-primary-hover disabled:opacity-50"
              >
                <Check size={12} />
                Save
              </button>
              <button
                onClick={handleCancelEdit}
                className="flex items-center gap-1 px-3 py-1 border border-border rounded text-xs hover:bg-surface"
              >
                <X size={12} />
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Collapsed summary + toggle */}
            <button
              onClick={() => setExpanded(v => !v)}
              className="flex items-center gap-1.5 text-sm text-foreground-muted hover:text-text transition-colors"
            >
              <span className="italic">commented</span>
              {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>

            {/* Expanded markdown body */}
            {expanded && (
              <div className="mt-2 prose prose-sm max-w-none text-text rounded bg-surface p-3 text-sm [&>*]:m-0 [&>p]:mb-2 [&>ul]:mb-2 [&>ol]:mb-2 [&>pre]:mb-2 [&>h1]:mb-1 [&>h2]:mb-1 [&>h3]:mb-1 [&>code]:bg-border [&>code]:px-1 [&>code]:rounded">
                <ReactMarkdown>{body}</ReactMarkdown>
              </div>
            )}

            {/* Own comment actions */}
            {isOwn && (
              <div className="flex gap-3 mt-1">
                <button
                  onClick={() => { setEditing(true); setExpanded(false); }}
                  className="flex items-center gap-1 text-xs text-foreground-muted hover:text-primary transition-colors"
                >
                  <Pencil size={11} />
                  Edit
                </button>
                <button
                  onClick={() => onDelete(entry.id, entry.data.id)}
                  className="flex items-center gap-1 text-xs text-foreground-muted hover:text-red-600 transition-colors"
                >
                  <Trash2 size={11} />
                  Delete
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default CommentItem;
