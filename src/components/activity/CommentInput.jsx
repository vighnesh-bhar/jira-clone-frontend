import { useState } from 'react';
import { Send } from 'lucide-react';

const CommentInput = ({ onSubmit, disabled }) => {
  const [body, setBody] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = body.trim();
    if (!trimmed || submitting) return;

    setSubmitting(true);
    setBody('');
    try {
      await onSubmit(trimmed);
    } finally {
      setSubmitting(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      handleSubmit(e);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <textarea
        value={body}
        onChange={e => setBody(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Add a comment… (Ctrl+Enter to submit, supports Markdown)"
        className="w-full rounded border border-border px-3 py-2 text-sm resize-none focus:outline-none focus:ring-1 focus:ring-primary"
        rows={3}
        disabled={disabled || submitting}
      />
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={!body.trim() || submitting || disabled}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-primary text-primary-foreground rounded text-sm font-medium hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <Send size={14} />
          {submitting ? 'Posting…' : 'Comment'}
        </button>
      </div>
    </form>
  );
};

export default CommentInput;
