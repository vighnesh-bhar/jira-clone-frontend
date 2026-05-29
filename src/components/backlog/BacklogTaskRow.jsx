import { Draggable } from '@hello-pangea/dnd';
import { allMockUsers } from '../../api/mockData';
import UserAvatar from '../activity/UserAvatar';

const PRIORITY_COLORS = {
  Critical: 'bg-red-100 text-red-800',
  High: 'bg-orange-100 text-orange-800',
  Medium: 'bg-yellow-100 text-yellow-800',
  Low: 'bg-blue-100 text-blue-800',
};

const BacklogTaskRow = ({ task, index, readOnly = false }) => {
  const assignee = allMockUsers.find(u => u.id === task.assignee) ?? null;

  return (
    <Draggable draggableId={String(task.id)} index={index} isDragDisabled={readOnly}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={`flex items-center gap-3 px-3 py-2 rounded border text-sm transition-colors select-none ${
            snapshot.isDragging
              ? 'border-primary bg-primary/5 shadow-md'
              : 'border-border bg-background hover:bg-surface'
          }`}
        >
          {/* Priority badge */}
          <span
            className={`px-1.5 py-0.5 rounded text-xs font-medium flex-shrink-0 ${
              PRIORITY_COLORS[task.priority] ?? 'bg-gray-100 text-gray-800'
            }`}
          >
            {task.priority}
          </span>

          {/* Title */}
          <span className="flex-1 truncate text-text">{task.title}</span>

          {/* Assignee avatar */}
          {assignee && <UserAvatar user={assignee} size="sm" />}
        </div>
      )}
    </Draggable>
  );
};

export default BacklogTaskRow;
