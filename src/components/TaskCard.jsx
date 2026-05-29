import { Calendar } from 'lucide-react';

const getPriorityColor = (priority) => {
  switch (priority?.toLowerCase()) {
    case 'critical':
      return 'bg-red-100 text-red-800 border-red-300';
    case 'high':
      return 'bg-orange-100 text-orange-800 border-orange-300';
    case 'medium':
      return 'bg-yellow-100 text-yellow-800 border-yellow-300';
    case 'low':
      return 'bg-blue-100 text-blue-800 border-blue-300';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-300';
  }
};

const getAssigneeAvatar = (userId, teamMembers = []) => {
  const colors = ['bg-purple-500', 'bg-pink-500', 'bg-blue-500', 'bg-green-500', 'bg-yellow-500'];

  if (!userId) {
    return (
      <div className="bg-gray-300 w-8 h-8 rounded-full flex items-center justify-center text-gray-500 text-xs font-semibold">
        ?
      </div>
    );
  }

  const member = teamMembers.find((m) => String(m.id) === String(userId));
  const name = member?.name ?? '';
  const parts = name.trim().split(/\s+/);
  const initials = parts.length >= 2
    ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
    : name.slice(0, 2).toUpperCase() || '?';

  const hash = String(userId).split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
  const colorClass = colors[hash % colors.length];

  return (
    <div
      className={`${colorClass} w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-semibold`}
      title={member?.name ?? 'Unknown user'}
    >
      {initials}
    </div>
  );
};

const TaskCard = ({ task, isDragging, teamMembers = [] }) => {
  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <div
      className={`bg-background border border-border rounded-lg p-3 shadow-sm hover:shadow-md transition-all cursor-grab active:cursor-grabbing ${
        isDragging ? 'opacity-50 shadow-lg' : ''
      }`}
    >
      {/* Task Title */}
      <h3 className="text-sm font-medium text-text mb-3 line-clamp-2">
        {task.title}
      </h3>

      {/* Priority Badge */}
      <div className="mb-3">
        <span
          className={`inline-block text-xs font-semibold px-2 py-1 rounded border ${getPriorityColor(
            task.priority
          )}`}
        >
          {task.priority}
        </span>
      </div>

      {/* Labels */}
      {task.labels && task.labels.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-1">
          {task.labels.slice(0, 2).map((label, idx) => (
            <span
              key={idx}
              className="text-xs bg-surface text-foreground-muted px-2 py-1 rounded"
            >
              {label}
            </span>
          ))}
          {task.labels.length > 2 && (
            <span className="text-xs bg-surface text-foreground-muted px-2 py-1 rounded">
              +{task.labels.length - 2}
            </span>
          )}
        </div>
      )}

      {/* Footer: Assignee and Due Date */}
      <div className="flex items-center justify-between">
        {/* Assignee Avatar */}
        <div className="shrink-0">
          {getAssigneeAvatar(task.assignee, teamMembers)}
        </div>

        {/* Due Date */}
        {task.dueDate && (
          <div className="flex items-center gap-1 text-xs text-foreground-muted">
            <Calendar size={12} />
            <span>{formatDate(task.dueDate)}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default TaskCard;
