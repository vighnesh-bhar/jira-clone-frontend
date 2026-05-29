import { Droppable } from '@hello-pangea/dnd';
import BacklogTaskRow from './BacklogTaskRow';

const BacklogSection = ({ tasks, readOnly = false }) => (
  <div className="rounded-lg border border-border bg-background">
    <div className="flex items-center justify-between px-4 py-3 border-b border-border">
      <h2 className="font-semibold text-text">Backlog</h2>
      <span className="text-xs text-foreground-muted">{tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}</span>
    </div>

    <Droppable droppableId="__backlog__">
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.droppableProps}
          className={`p-3 space-y-1.5 min-h-[60px] transition-colors ${snapshot.isDraggingOver ? 'bg-primary/5' : ''}`}
        >
          {tasks.length === 0 && !snapshot.isDraggingOver && (
            <p className="text-xs text-foreground-muted italic text-center py-3">
              No unassigned tasks. Drag tasks here or create a new task.
            </p>
          )}
          {tasks.map((task, index) => (
            <BacklogTaskRow key={task.id} task={task} index={index} readOnly={readOnly} />
          ))}
          {provided.placeholder}
        </div>
      )}
    </Droppable>
  </div>
);

export default BacklogSection;
