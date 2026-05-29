import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import TaskCard from './TaskCard';

const COLUMNS = [
  { id: 'todo',        label: 'Todo' },
  { id: 'in-progress', label: 'In Progress' },
  { id: 'in-review',   label: 'In Review' },
  { id: 'done',        label: 'Done' },
];

const KanbanBoard = ({ tasks, onTaskSelect, onTaskStatusChange, readOnly = false, teamMembers = [] }) => {
  // Group tasks by status
  const tasksByStatus = COLUMNS.reduce((acc, col) => {
    acc[col.id] = tasks.filter((task) => task.status === col.id);
    return acc;
  }, {});

  // Handle drag end
  const handleDragEnd = (result) => {
    const { source, destination, draggableId } = result;

    // If dropped outside a valid droppable area
    if (!destination) {
      return;
    }

    // If dropped in the same position
    if (
      source.droppableId === destination.droppableId &&
      source.index === destination.index
    ) {
      return;
    }

    // Find the task that was dragged
    const taskId = draggableId;
    const task = tasks.find((t) => String(t.id) === taskId);

    if (!task) {
      return;
    }

    // If the status changed, update the task
    if (source.droppableId !== destination.droppableId) {
      const newStatus = destination.droppableId;
      onTaskStatusChange(taskId, { status: newStatus });
    }
  };

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <div className="grid grid-cols-4 gap-4 p-4 bg-surface rounded-lg">
        {COLUMNS.map((column) => (
          <div key={column.id} className="flex flex-col">
            {/* Column Header */}
            <div className="mb-4">
              <h2 className="text-lg font-semibold text-text">
                {column.label}
                <span className="ml-2 text-sm text-foreground-muted">
                  ({tasksByStatus[column.id].length})
                </span>
              </h2>
            </div>

            {/* Droppable Column */}
            <Droppable droppableId={column.id}>
              {(provided, snapshot) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className={`flex-1 rounded-lg border-2 p-3 transition-colors ${
                    snapshot.isDraggingOver
                      ? 'border-primary bg-primary/5'
                      : 'border-border bg-background'
                  }`}
                  style={{ minHeight: '500px' }}
                >
                  <div className="space-y-3">
                    {tasksByStatus[column.id].map((task, index) => (
                      <Draggable
                        key={task.id}
                        draggableId={String(task.id)}
                        index={index}
                        isDragDisabled={readOnly}
                      >
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            onClick={() => onTaskSelect(task)}
                          >
                            <TaskCard
                              task={task}
                              isDragging={snapshot.isDragging}
                              teamMembers={teamMembers}
                            />
                          </div>
                        )}
                      </Draggable>
                    ))}
                  </div>
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </div>
        ))}
      </div>
    </DragDropContext>
  );
};

export default KanbanBoard;
