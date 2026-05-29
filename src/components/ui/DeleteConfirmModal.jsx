import { X } from 'lucide-react';

const DeleteConfirmModal = ({ isOpen, title, message, onConfirm, onCancel, isLoading = false }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="relative w-full max-w-sm rounded-lg border border-border bg-background p-6 shadow-lg">
        <button
          onClick={onCancel}
          className="absolute right-4 top-4 text-foreground-muted hover:text-foreground"
          aria-label="Close modal"
        >
          <X size={20} />
        </button>

        <h2 className="pr-8 text-lg font-semibold text-text">{title}</h2>
        <p className="mt-3 text-sm text-foreground-muted">{message}</p>

        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={onCancel}
            disabled={isLoading}
            className="rounded border border-border px-4 py-2 text-sm font-medium text-text hover:bg-surface disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={isLoading}
            className="rounded bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
          >
            {isLoading ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteConfirmModal;
