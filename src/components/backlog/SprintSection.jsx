import { useState } from 'react';
import { Droppable } from '@hello-pangea/dnd';
import { ChevronDown, ChevronRight, Play, CheckSquare } from 'lucide-react';
import BacklogTaskRow from './BacklogTaskRow';

const STATUS_BADGE = {
  planned: 'bg-gray-100 text-gray-700',
  active: 'bg-green-100 text-green-800',
  completed: 'bg-blue-100 text-blue-800',
};

const formatDateRange = (start, end) => {
  if (!start && !end) return null;
  const fmt = (d) => d ? new Date(d).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : '?';
  return `${fmt(start)} – ${fmt(end)}`;
};

const daysRemaining = (endDate) => {
  if (!endDate) return null;
  const diff = Math.ceil((new Date(endDate) - new Date()) / (1000 * 60 * 60 * 24));
  return diff;
};

const SprintSection = ({ sprint, tasks, onStart, onComplete, readOnly = false }) => {
  const [collapsed, setCollapsed] = useState(sprint.status === 'completed');

  const dateRange = formatDateRange(sprint.startDate, sprint.endDate);
  const daysLeft = sprint.status === 'active' ? daysRemaining(sprint.endDate) : null;

  return (
    <div className="rounded-lg border border-border bg-background">
      {/* Header */}
      <div
        className="flex items-center gap-3 px-4 py-3 cursor-pointer select-none hover:bg-surface transition-colors"
        onClick={() => setCollapsed(v => !v)}
      >
        {collapsed ? <ChevronRight size={16} /> : <ChevronDown size={16} />}

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-text">{sprint.name}</span>
            <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${STATUS_BADGE[sprint.status]}`}>
              {sprint.status}
            </span>
            {dateRange && (
              <span className="text-xs text-foreground-muted">{dateRange}</span>
            )}
            {daysLeft !== null && (
              <span className={`text-xs font-medium ${daysLeft <= 2 ? 'text-red-600' : 'text-foreground-muted'}`}>
                {daysLeft > 0 ? `${daysLeft}d left` : daysLeft === 0 ? 'ends today' : 'overdue'}
              </span>
            )}
          </div>
          {sprint.goal && (
            <p className="text-xs text-foreground-muted mt-0.5 truncate">{sprint.goal}</p>
          )}
        </div>

        <span className="text-xs text-foreground-muted flex-shrink-0">
          {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}
        </span>

        {/* Action buttons — stop propagation so clicking them doesn't toggle collapse */}
        {sprint.status === 'planned' && onStart && (
          <button
            onClick={e => { e.stopPropagation(); onStart(sprint); }}
            className="flex items-center gap-1.5 px-2.5 py-1 bg-primary text-primary-foreground rounded text-xs font-medium hover:bg-primary-hover transition-colors"
          >
            <Play size={11} />
            Start Sprint
          </button>
        )}
        {sprint.status === 'active' && onComplete && (
          <button
            onClick={e => { e.stopPropagation(); onComplete(sprint); }}
            className="flex items-center gap-1.5 px-2.5 py-1 border border-border rounded text-xs font-medium hover:bg-surface transition-colors"
          >
            <CheckSquare size={11} />
            Complete
          </button>
        )}
      </div>

      {/* Task list */}
      {!collapsed && (
        <Droppable droppableId={sprint.id}>
          {(provided, snapshot) => (
            <div
              ref={provided.innerRef}
              {...provided.droppableProps}
              className={`p-3 space-y-1.5 min-h-[60px] border-t border-border transition-colors ${snapshot.isDraggingOver ? 'bg-primary/5' : ''}`}
            >
              {tasks.length === 0 && !snapshot.isDraggingOver && (
                <p className="text-xs text-foreground-muted italic text-center py-3">
                  No tasks in this sprint yet. Drag tasks here from the backlog.
                </p>
              )}
              {tasks.map((task, index) => (
                <BacklogTaskRow key={task.id} task={task} index={index} readOnly={readOnly} />
              ))}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      )}
    </div>
  );
};

export default SprintSection;
