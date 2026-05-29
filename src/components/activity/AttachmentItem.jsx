import { Paperclip, Download, Trash2 } from 'lucide-react';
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

const formatSize = (bytes) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const AttachmentItem = ({ entry, user, currentUserId, onDelete }) => {
  const { fileName, fileSize, dataUrl } = entry.data;
  const isOwn = entry.userId === currentUserId;

  return (
    <div className="flex gap-3 items-start">
      <UserAvatar user={user} size="sm" />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1.5">
          <span className="text-sm font-medium text-text">{user?.name ?? 'Unknown'}</span>
          <span className="text-xs text-foreground-muted">attached a file</span>
          <span className="text-xs text-foreground-muted ml-auto">{formatTime(entry.timestamp)}</span>
        </div>

        {/* File row */}
        <div className="flex items-center gap-2 px-3 py-2 border border-border rounded bg-surface">
          <Paperclip size={14} className="text-foreground-muted flex-shrink-0" />
          <span className="text-sm font-medium truncate flex-1">{fileName}</span>
          <span className="text-xs text-foreground-muted whitespace-nowrap">{formatSize(fileSize)}</span>

          {dataUrl && (
            <a
              href={dataUrl}
              download={fileName}
              className="flex items-center gap-1 px-2 py-1 text-xs text-primary hover:text-primary-hover transition-colors"
            >
              <Download size={12} />
              Download
            </a>
          )}

          {isOwn && (
            <button
              onClick={() => onDelete(entry.id, entry.data.id)}
              className="flex items-center gap-1 text-xs text-foreground-muted hover:text-red-600 transition-colors"
            >
              <Trash2 size={12} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default AttachmentItem;
