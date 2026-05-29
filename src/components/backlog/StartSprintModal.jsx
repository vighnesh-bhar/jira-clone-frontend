import { X, Play } from 'lucide-react';

const StartSprintModal = ({ sprint, taskCount, onClose, onConfirm }) => (
  <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
    <div className="bg-background rounded-lg shadow-xl w-full max-w-sm">
      <div className="flex items-center justify-between p-5 border-b border-border">
        <h2 className="text-lg font-semibold">Start Sprint</h2>
        <button onClick={onClose} className="p-1 hover:bg-surface rounded"><X size={18} /></button>
      </div>

      <div className="p-5 space-y-4">
        <p className="text-sm text-foreground-muted">
          You are about to start <span className="font-medium text-text">{sprint.name}</span>.
        </p>

        {sprint.goal && (
          <div className="rounded bg-surface p-3">
            <p className="text-xs font-semibold text-foreground-muted uppercase tracking-wide mb-1">Sprint Goal</p>
            <p className="text-sm text-text">{sprint.goal}</p>
          </div>
        )}

        <div className="flex items-center justify-between text-sm">
          <span className="text-foreground-muted">Tasks included</span>
          <span className="font-semibold text-text">{taskCount}</span>
        </div>

        {(sprint.startDate || sprint.endDate) && (
          <div className="flex items-center justify-between text-sm">
            <span className="text-foreground-muted">Duration</span>
            <span className="text-text">
              {sprint.startDate} {sprint.endDate ? `→ ${sprint.endDate}` : ''}
            </span>
          </div>
        )}
      </div>

      <div className="flex gap-3 p-5 pt-0">
        <button onClick={onClose} className="flex-1 px-4 py-2 border border-border rounded text-sm hover:bg-surface">Cancel</button>
        <button
          onClick={onConfirm}
          className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded text-sm font-medium hover:bg-primary-hover"
        >
          <Play size={14} />
          Start Sprint
        </button>
      </div>
    </div>
  </div>
);

export default StartSprintModal;
