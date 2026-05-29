import { useState, useEffect } from 'react';
import { X, Trash2 } from 'lucide-react';
import ActivityFeed from './activity/ActivityFeed';

const getPriorityColor = (priority) => {
  switch (priority?.toLowerCase()) {
    case 'critical':
      return 'bg-red-100 text-red-800';
    case 'high':
      return 'bg-orange-100 text-orange-800';
    case 'medium':
      return 'bg-yellow-100 text-yellow-800';
    case 'low':
      return 'bg-blue-100 text-blue-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};


const TaskDetailPanel = ({
  task,
  project,
  teamMembers,
  onClose,
  onUpdate,
  onDelete,
  projectId,
  readOnly = false,
}) => {
  const [editingField, setEditingField] = useState(null);
  const [formData, setFormData] = useState(task);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    setFormData(task);
  }, [task]);

  const handleFieldChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSaveField = async (field) => {
    if (formData[field] !== task[field]) {
      await onUpdate(task.id, { [field]: formData[field] });
    }
    setEditingField(null);
  };

  const handleDeleteTask = async () => {
    await onDelete(task.id);
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toISOString().split('T')[0];
  };

  const getAssigneeName = (userId) => {
    if (userId == null || userId === '') return 'Unassigned';
    return teamMembers.find((m) => String(m.id) === String(userId))?.name ?? 'Unknown user';
  };

  return (
    <div className="w-96 bg-background border-l border-border shadow-lg flex flex-col max-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <h2 className="text-lg font-semibold">Task Details</h2>
        <button
          onClick={onClose}
          className="p-1 hover:bg-surface rounded transition-colors"
        >
          <X size={20} />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* Task Title */}
        <div>
          <label className="block text-sm font-medium mb-2">Title</label>
          {editingField === 'title' && !readOnly ? (
            <div className="flex gap-2">
              <input
                type="text"
                value={formData.title}
                onChange={(e) => handleFieldChange('title', e.target.value)}
                className="flex-1 rounded border border-border px-3 py-2 text-sm"
                autoFocus
              />
              <button
                onClick={() => handleSaveField('title')}
                className="px-3 py-2 bg-primary text-primary-foreground rounded hover:bg-primary-hover text-sm font-medium"
              >
                Save
              </button>
            </div>
          ) : (
            <p
              onClick={!readOnly ? () => setEditingField('title') : undefined}
              className={`text-text ${!readOnly ? 'cursor-pointer hover:text-primary transition-colors' : ''}`}
            >
              {formData.title}
            </p>
          )}
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium mb-2">Description</label>
          {editingField === 'description' && !readOnly ? (
            <div className="flex flex-col gap-2">
              <textarea
                value={formData.description}
                onChange={(e) =>
                  handleFieldChange('description', e.target.value)
                }
                className="rounded border border-border px-3 py-2 text-sm resize-none"
                rows="3"
                autoFocus
              />
              <button
                onClick={() => handleSaveField('description')}
                className="px-3 py-2 bg-primary text-primary-foreground rounded hover:bg-primary-hover text-sm font-medium"
              >
                Save
              </button>
            </div>
          ) : (
            <p
              onClick={!readOnly ? () => setEditingField('description') : undefined}
              className={`text-sm text-text ${!readOnly ? 'cursor-pointer hover:text-primary transition-colors' : ''}`}
            >
              {formData.description || 'No description'}
            </p>
          )}
        </div>

        {/* Priority */}
        <div>
          <label className="block text-sm font-medium mb-2">Priority</label>
          {editingField === 'priority' && !readOnly ? (
            <div className="flex gap-2">
              <select
                value={formData.priority}
                onChange={(e) =>
                  handleFieldChange('priority', e.target.value)
                }
                className="flex-1 rounded border border-border px-3 py-2 text-sm"
                autoFocus
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Urgent">Urgent</option>
              </select>
              <button
                onClick={() => handleSaveField('priority')}
                className="px-3 py-2 bg-primary text-primary-foreground rounded hover:bg-primary-hover text-sm font-medium"
              >
                Save
              </button>
            </div>
          ) : (
            <div
              onClick={!readOnly ? () => setEditingField('priority') : undefined}
              className={`inline-block px-3 py-1 rounded text-sm font-medium ${!readOnly ? 'cursor-pointer hover:opacity-80 transition-opacity' : ''} ${getPriorityColor(formData.priority)}`}
            >
              {formData.priority}
            </div>
          )}
        </div>

        {/* Assignee */}
        <div>
          <label className="block text-sm font-medium mb-2">Assignee</label>
          {editingField === 'assignee' && !readOnly ? (
            <div className="flex gap-2">
              <select
                value={formData.assignee != null ? String(formData.assignee) : ''}
                onChange={(e) => handleFieldChange('assignee', e.target.value)}
                className="flex-1 rounded border border-border px-3 py-2 text-sm"
                autoFocus
              >
                {teamMembers.map((member) => (
                  <option key={member.id} value={String(member.id)}>
                    {member.name}
                  </option>
                ))}
              </select>
              <button
                onClick={() => handleSaveField('assignee')}
                className="px-3 py-2 bg-primary text-primary-foreground rounded hover:bg-primary-hover text-sm font-medium"
              >
                Save
              </button>
            </div>
          ) : (
            <p
              onClick={!readOnly ? () => setEditingField('assignee') : undefined}
              className={`text-text ${!readOnly ? 'cursor-pointer hover:text-primary transition-colors' : ''}`}
            >
              {getAssigneeName(formData.assignee)}
            </p>
          )}
        </div>

        {/* Due Date */}
        <div>
          <label className="block text-sm font-medium mb-2">Due Date</label>
          {editingField === 'dueDate' && !readOnly ? (
            <div className="flex gap-2">
              <input
                type="date"
                value={formatDate(formData.dueDate)}
                onChange={(e) =>
                  handleFieldChange('dueDate', e.target.value)
                }
                className="flex-1 rounded border border-border px-3 py-2 text-sm"
                autoFocus
              />
              <button
                onClick={() => handleSaveField('dueDate')}
                className="px-3 py-2 bg-primary text-primary-foreground rounded hover:bg-primary-hover text-sm font-medium"
              >
                Save
              </button>
            </div>
          ) : (
            <p
              onClick={!readOnly ? () => setEditingField('dueDate') : undefined}
              className={`text-text ${!readOnly ? 'cursor-pointer hover:text-primary transition-colors' : ''}`}
            >
              {formData.dueDate
                ? new Date(formData.dueDate).toLocaleDateString()
                : 'No due date'}
            </p>
          )}
        </div>

        {/* Labels */}
        <div>
          <label className="block text-sm font-medium mb-2">Labels</label>
          {editingField === 'labels' && !readOnly ? (
            <div className="flex flex-col gap-2">
              <div className="space-y-2">
                {project.labels.map((label) => (
                  <label key={label} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={formData.labels.includes(label)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          handleFieldChange('labels', [
                            ...formData.labels,
                            label,
                          ]);
                        } else {
                          handleFieldChange(
                            'labels',
                            formData.labels.filter((l) => l !== label)
                          );
                        }
                      }}
                      className="rounded border-border"
                    />
                    <span className="text-sm">{label}</span>
                  </label>
                ))}
              </div>
              <button
                onClick={() => handleSaveField('labels')}
                className="px-3 py-2 bg-primary text-primary-foreground rounded hover:bg-primary-hover text-sm font-medium"
              >
                Save
              </button>
            </div>
          ) : (
            <div
              onClick={!readOnly ? () => setEditingField('labels') : undefined}
              className={`flex flex-wrap gap-2 ${!readOnly ? 'cursor-pointer' : ''}`}
            >
              {formData.labels.length > 0 ? (
                formData.labels.map((label) => (
                  <span
                    key={label}
                    className="text-xs bg-surface text-foreground-muted px-2 py-1 rounded"
                  >
                    {label}
                  </span>
                ))
              ) : (
                <span className={`text-sm text-foreground-muted ${!readOnly ? 'hover:text-primary transition-colors' : ''}`}>
                  No labels
                </span>
              )}
            </div>
          )}
        </div>
        {/* Activity Feed */}
        <div className="border-t border-border pt-4">
          <ActivityFeed task={task} projectId={projectId} />
        </div>
      </div>

      {/* Delete Button — hidden for read-only viewers */}
      {!readOnly && (
        <div className="border-t border-border p-4">
          {showDeleteConfirm ? (
            <div className="space-y-2">
              <p className="text-sm text-foreground-muted mb-3">
                Are you sure you want to delete this task?
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="flex-1 px-3 py-2 rounded border border-border hover:bg-surface text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteTask}
                  className="flex-1 px-3 py-2 bg-red-600 text-white rounded hover:bg-red-700 text-sm font-medium flex items-center justify-center gap-2"
                >
                  <Trash2 size={16} />
                  Delete
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="w-full px-3 py-2 bg-red-600 text-white rounded hover:bg-red-700 text-sm font-medium flex items-center justify-center gap-2"
            >
              <Trash2 size={16} />
              Delete Task
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default TaskDetailPanel;
