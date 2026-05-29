import { ArrowRight } from 'lucide-react';
import UserAvatar from './UserAvatar';

const STATUS_LABELS = {
  backlog: 'Backlog',
  todo: 'Todo',
  'in-progress': 'In Progress',
  'in-review': 'In Review',
  done: 'Done',
};

const formatTime = (iso) => {
  if (!iso) return '';
  return new Date(iso).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const StatusChangeItem = ({ entry, user }) => {
  const { from, to } = entry.data;

  return (
    <div className="flex items-center gap-3 text-sm text-foreground-muted">
      <UserAvatar user={user} size="sm" />
      <div className="flex items-center gap-1.5 flex-wrap">
        <span className="font-medium text-text">{user?.name ?? 'Someone'}</span>
        <span>moved task</span>
        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-surface text-xs font-medium">
          {STATUS_LABELS[from] ?? from}
        </span>
        <ArrowRight size={12} className="flex-shrink-0" />
        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-surface text-xs font-medium">
          {STATUS_LABELS[to] ?? to}
        </span>
      </div>
      <span className="ml-auto text-xs whitespace-nowrap">{formatTime(entry.timestamp)}</span>
    </div>
  );
};

export default StatusChangeItem;
