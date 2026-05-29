import { useState } from 'react';
import { X, CheckCircle } from 'lucide-react';

const PRIORITY_COLORS = {
  Critical: 'bg-red-100 text-red-800',
  High: 'bg-orange-100 text-orange-800',
  Medium: 'bg-yellow-100 text-yellow-800',
  Low: 'bg-blue-100 text-blue-800',
};

const CompleteSprintModal = ({ sprint, incompleteTasks, otherSprints, onClose, onConfirm }) => {
  const [moveToSprintId, setMoveToSprintId] = useState('');
  const [createNew, setCreateNew] = useState(false);
  const [newSprintName, setNewSprintName] = useState(`${sprint.name} (continued)`);
  const [submitting, setSubmitting] = useState(false);

  const handleConfirm = async () => {
    setSubmitting(true);
    await onConfirm({ moveToSprintId: createNew ? '__new__' : moveToSprintId, newSprintName });
    setSubmitting(false);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-background rounded-lg shadow-xl w-full max-w-md">
        <div className="flex items-center justify-between p-5 border-b border-border">
          <h2 className="text-lg font-semibold">Complete Sprint</h2>
          <button onClick={onClose} className="p-1 hover:bg-surface rounded"><X size={18} /></button>
        </div>

        <div className="p-5 space-y-4">
          <p className="text-sm text-foreground-muted">
            Completing <span className="font-medium text-text">{sprint.name}</span>.
            Tasks in <span className="font-medium">In Review</span> will be marked as Done.
          </p>

          {incompleteTasks.length > 0 ? (
            <>
              <div>
                <p className="text-sm font-medium text-text mb-2">
                  {incompleteTasks.length} incomplete {incompleteTasks.length === 1 ? 'task' : 'tasks'}
                </p>
                <div className="space-y-1 max-h-40 overflow-y-auto">
                  {incompleteTasks.map(t => (
                    <div key={t.id} className="flex items-center gap-2 px-2 py-1.5 rounded bg-surface text-sm">
                      <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${PRIORITY_COLORS[t.priority] ?? 'bg-gray-100 text-gray-800'}`}>
                        {t.priority}
                      </span>
                      <span className="truncate text-text">{t.title}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-sm font-medium text-text mb-2">Move incomplete tasks to:</p>
                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="radio"
                      name="moveTo"
                      checked={!moveToSprintId && !createNew}
                      onChange={() => { setMoveToSprintId(''); setCreateNew(false); }}
                    />
                    Backlog
                  </label>

                  {otherSprints.filter(s => s.status !== 'completed').map(s => (
                    <label key={s.id} className="flex items-center gap-2 text-sm cursor-pointer">
                      <input
                        type="radio"
                        name="moveTo"
                        checked={moveToSprintId === s.id && !createNew}
                        onChange={() => { setMoveToSprintId(s.id); setCreateNew(false); }}
                      />
                      {s.name}
                    </label>
                  ))}

                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="radio"
                      name="moveTo"
                      checked={createNew}
                      onChange={() => { setCreateNew(true); setMoveToSprintId(''); }}
                    />
                    Create new sprint
                  </label>

                  {createNew && (
                    <input
                      type="text"
                      value={newSprintName}
                      onChange={e => setNewSprintName(e.target.value)}
                      className="w-full border border-border rounded px-3 py-1.5 text-sm ml-5"
                      placeholder="New sprint name"
                    />
                  )}
                </div>
              </div>
            </>
          ) : (
            <p className="text-sm text-green-600 font-medium flex items-center gap-2">
              <CheckCircle size={16} />
              All tasks are complete — great sprint!
            </p>
          )}
        </div>

        <div className="flex gap-3 p-5 pt-0">
          <button onClick={onClose} className="flex-1 px-4 py-2 border border-border rounded text-sm hover:bg-surface">Cancel</button>
          <button
            onClick={handleConfirm}
            disabled={submitting}
            className="flex-1 px-4 py-2 bg-primary text-primary-foreground rounded text-sm font-medium hover:bg-primary-hover disabled:opacity-50"
          >
            {submitting ? 'Completing…' : 'Complete Sprint'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CompleteSprintModal;
