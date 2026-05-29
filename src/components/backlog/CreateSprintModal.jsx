import { useState } from 'react';
import { X } from 'lucide-react';

const CreateSprintModal = ({ onClose, onSubmit }) => {
  const [form, setForm] = useState({ name: '', goal: '', startDate: '', endDate: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const set = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (form.startDate && form.endDate && form.endDate < form.startDate) {
      e.endDate = 'End date must be after start date';
    }
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const e2 = validate();
    if (Object.keys(e2).length) { setErrors(e2); return; }
    setSubmitting(true);
    await onSubmit({
      ...form,
      startDate: form.startDate ? `${form.startDate}T00:00:00.000Z` : undefined,
      endDate:   form.endDate   ? `${form.endDate}T00:00:00.000Z`   : undefined,
    });
    setSubmitting(false);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-background rounded-lg shadow-xl w-full max-w-md">
        <div className="flex items-center justify-between p-5 border-b border-border">
          <h2 className="text-lg font-semibold">Create Sprint</h2>
          <button onClick={onClose} className="p-1 hover:bg-surface rounded">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Name <span className="text-red-600">*</span></label>
            <input
              type="text"
              value={form.name}
              onChange={e => set('name', e.target.value)}
              className="w-full border border-border rounded px-3 py-2 text-sm"
              placeholder="e.g. Sprint 3"
            />
            {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Goal</label>
            <textarea
              value={form.goal}
              onChange={e => set('goal', e.target.value)}
              className="w-full border border-border rounded px-3 py-2 text-sm resize-none"
              rows={2}
              placeholder="What does this sprint aim to achieve?"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1">Start Date</label>
              <input
                type="date"
                value={form.startDate}
                onChange={e => set('startDate', e.target.value)}
                className="w-full border border-border rounded px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">End Date</label>
              <input
                type="date"
                value={form.endDate}
                onChange={e => set('endDate', e.target.value)}
                className="w-full border border-border rounded px-3 py-2 text-sm"
              />
              {errors.endDate && <p className="text-xs text-red-600 mt-1">{errors.endDate}</p>}
            </div>
          </div>

          <div className="flex gap-3 pt-2 border-t border-border">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-2 border border-border rounded text-sm hover:bg-surface">Cancel</button>
            <button type="submit" disabled={submitting} className="flex-1 px-4 py-2 bg-primary text-primary-foreground rounded text-sm font-medium hover:bg-primary-hover disabled:opacity-50">
              {submitting ? 'Creating…' : 'Create Sprint'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateSprintModal;
