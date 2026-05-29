import { useState } from 'react';
import { X } from 'lucide-react';

const AddTaskModal = ({ project, teamMembers, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    assignee: String(teamMembers[0]?.id ?? ''),
    priority: 'Medium',
    dueDate: '',
    labels: [],
  });

  const [formErrors, setFormErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
    // Clear error for this field
    if (formErrors[field]) {
      setFormErrors((prev) => ({
        ...prev,
        [field]: '',
      }));
    }
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.title.trim()) {
      errors.title = 'Title is required';
    }
    if (!formData.assignee) {
      errors.assignee = 'Assignee is required';
    }
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({
        title: formData.title,
        description: formData.description,
        assignee: formData.assignee,
        priority: formData.priority,
        dueDate: formData.dueDate,
        labels: formData.labels,
        status: 'backlog',
      });
    } catch (error) {
      console.error('Error submitting form:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-background rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border sticky top-0 bg-background">
          <h2 className="text-2xl font-semibold">Add New Task</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-surface rounded transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Title */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Title <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => handleChange('title', e.target.value)}
              className="w-full rounded border border-border px-3 py-2 text-text"
              placeholder="Enter task title"
            />
            {formErrors.title && (
              <p className="text-red-600 text-xs mt-1">{formErrors.title}</p>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => handleChange('description', e.target.value)}
              className="w-full rounded border border-border px-3 py-2 text-text resize-none"
              rows="4"
              placeholder="Enter task description"
            />
          </div>

          {/* Priority and Assignee */}
          <div className="grid grid-cols-2 gap-4">
            {/* Priority */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Priority
              </label>
              <select
                value={formData.priority}
                onChange={(e) => handleChange('priority', e.target.value)}
                className="w-full rounded border border-border px-3 py-2 text-text"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Urgent">Urgent</option>
              </select>
            </div>

            {/* Assignee */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Assignee <span className="text-red-600">*</span>
              </label>
              <select
                value={formData.assignee}
                onChange={(e) => handleChange('assignee', e.target.value)}
                className="w-full rounded border border-border px-3 py-2 text-text"
              >
                {teamMembers.map((member) => (
                  <option key={member.id} value={String(member.id)}>
                    {member.name}
                  </option>
                ))}
              </select>
              {formErrors.assignee && (
                <p className="text-red-600 text-xs mt-1">
                  {formErrors.assignee}
                </p>
              )}
            </div>
          </div>

          {/* Due Date */}
          <div>
            <label className="block text-sm font-medium mb-2">Due Date</label>
            <input
              type="date"
              value={formData.dueDate}
              onChange={(e) => handleChange('dueDate', e.target.value)}
              className="w-full rounded border border-border px-3 py-2 text-text"
            />
          </div>

          {/* Labels */}
          <div>
            <label className="block text-sm font-medium mb-3">Labels</label>
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {project.labels.map((label) => (
                <label
                  key={label}
                  className="flex items-center gap-3 p-2 rounded hover:bg-surface transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={formData.labels.includes(label)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        handleChange('labels', [
                          ...formData.labels,
                          label,
                        ]);
                      } else {
                        handleChange(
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
          </div>

          {/* Buttons */}
          <div className="flex gap-3 pt-4 border-t border-border">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 rounded border border-border hover:bg-surface text-text font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 px-4 py-2 bg-primary text-primary-foreground rounded hover:bg-primary-hover font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Creating...' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddTaskModal;
