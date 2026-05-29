import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, CheckSquare, FolderOpen, User, Loader2 } from 'lucide-react';
import { searchAll } from '../../api/search';

const TYPE_META = {
  TASK:    { label: 'Tasks',    Icon: CheckSquare },
  PROJECT: { label: 'Projects', Icon: FolderOpen },
  USER:    { label: 'Users',    Icon: User },
};

const SearchBar = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setOpen(false);
      setLoading(false);
      return;
    }
    setLoading(true);
    setOpen(true);
    const timer = setTimeout(async () => {
      const res = await searchAll(query);
      setLoading(false);
      if (res.success) setResults(res.data.results ?? []);
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const handler = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      setOpen(false);
      setQuery('');
    }
  };

  const handleSelect = (item) => {
    setOpen(false);
    setQuery('');
    if (item.type === 'TASK') navigate(`/projects/${item.projectId}/board`);
    else if (item.type === 'PROJECT') navigate(`/projects/${item.id}/board`);
    else navigate('/users');
  };

  const grouped = results.reduce((acc, item) => {
    (acc[item.type] = acc[item.type] || []).push(item);
    return acc;
  }, {});

  const hasResults = results.length > 0;

  return (
    <div ref={containerRef} className="relative flex-1 max-w-md mx-8">
      <div className="relative">
        <Search
          size={15}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-text opacity-40 pointer-events-none"
        />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => query.trim() && setOpen(true)}
          placeholder="Search tasks, projects, people…"
          className="w-full pl-9 pr-4 py-1.5 text-sm bg-surface border border-border rounded-lg text-text placeholder-text focus:outline-none focus:ring-2 focus:ring-accent"
        />
      </div>

      {open && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-card border border-border rounded-xl shadow-custom overflow-hidden z-50">
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-6 text-sm text-text opacity-50">
              <Loader2 size={14} className="animate-spin" />
              Searching…
            </div>
          ) : !hasResults ? (
            <div className="py-6 text-center text-sm text-text opacity-50">No results found</div>
          ) : (
            Object.entries(TYPE_META).map(([type, { label, Icon }]) => {
              const items = grouped[type];
              if (!items?.length) return null;
              return (
                <div key={type}>
                  <div className="px-3 py-1.5 text-xs font-semibold text-text opacity-40 uppercase tracking-wide bg-surface border-b border-border">
                    {label}
                  </div>
                  {items.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => handleSelect(item)}
                      className="w-full flex items-center gap-3 px-3 py-2 text-sm text-text hover:bg-surface transition-colors text-left"
                    >
                      <Icon size={13} className="opacity-50 shrink-0" />
                      <span className="truncate">{item.title}</span>
                      {item.taskKey && (
                        <span className="ml-auto text-xs opacity-40 font-mono shrink-0">
                          {item.taskKey}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};

export default SearchBar;
