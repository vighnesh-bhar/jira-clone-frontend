import { useState, useEffect, useRef } from 'react';
import { ChevronDown, X } from 'lucide-react';

const STATUS_OPTIONS = [
  { value: 'backlog',     label: 'Backlog' },
  { value: 'todo',        label: 'To Do' },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'in-review',   label: 'In Review' },
  { value: 'done',        label: 'Done' },
];

const PRIORITY_OPTIONS = [
  { value: 'Urgent', label: 'Urgent' },
  { value: 'High',   label: 'High' },
  { value: 'Medium', label: 'Medium' },
  { value: 'Low',    label: 'Low' },
];

const MultiSelect = ({ label, options, selected, onChange }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const toggle = (value) => {
    if (selected.includes(value)) onChange(selected.filter((v) => v !== value));
    else onChange([...selected, value]);
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-lg border transition-colors ${
          selected.length > 0
            ? 'border-accent bg-surface text-text'
            : 'border-border bg-surface text-text hover:bg-muted'
        }`}
      >
        {label}
        {selected.length > 0 && (
          <span className="bg-accent text-white text-[10px] font-bold rounded-full h-4 w-4 flex items-center justify-center leading-none shrink-0">
            {selected.length}
          </span>
        )}
        <ChevronDown
          size={13}
          className={`transition-transform shrink-0 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div className="absolute top-full left-0 mt-1 w-48 bg-card border border-border rounded-lg shadow-custom z-40 py-1">
          {options.map(({ value, label: optLabel }) => (
            <label
              key={value}
              className="flex items-center gap-2 px-3 py-2 text-sm text-text hover:bg-surface cursor-pointer select-none"
            >
              <input
                type="checkbox"
                checked={selected.includes(value)}
                onChange={() => toggle(value)}
                className="rounded"
              />
              {optLabel}
            </label>
          ))}
        </div>
      )}
    </div>
  );
};

export const EMPTY_FILTERS = { status: [], priority: [], assignee: [] };

export const applyFilters = (tasks, filters) =>
  tasks.filter(
    (t) =>
      (!filters.status.length || filters.status.includes(t.status)) &&
      (!filters.priority.length || filters.priority.includes(t.priority)) &&
      (!filters.assignee.length || filters.assignee.includes(t.assignee))
  );

const FilterBar = ({ filters, onChange, teamMembers = [], allUsers = [] }) => {
  const assigneeOptions = teamMembers.map((member) => ({
    value: member.id,
    label: member.name,
  }));

  const hasActive =
    filters.status.length > 0 ||
    filters.priority.length > 0 ||
    filters.assignee.length > 0;

  const clearAll = () => onChange(EMPTY_FILTERS);

  const removeChip = (field, value) =>
    onChange({ ...filters, [field]: filters[field].filter((v) => v !== value) });

  const statusLabel = (v) => STATUS_OPTIONS.find((o) => o.value === v)?.label ?? v;
  const assigneeLabel = (id) => {
    const member = teamMembers.find((m) => m.id === id);
    return member?.name ?? `User ${id}`;
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-xs text-text opacity-40 font-semibold uppercase tracking-wide">
          Filter:
        </span>

        <MultiSelect
          label="Status"
          options={STATUS_OPTIONS}
          selected={filters.status}
          onChange={(v) => onChange({ ...filters, status: v })}
        />
        <MultiSelect
          label="Priority"
          options={PRIORITY_OPTIONS}
          selected={filters.priority}
          onChange={(v) => onChange({ ...filters, priority: v })}
        />
        {assigneeOptions.length > 0 && (
          <MultiSelect
            label="Assignee"
            options={assigneeOptions}
            selected={filters.assignee}
            onChange={(v) => onChange({ ...filters, assignee: v })}
          />
        )}

        {hasActive && (
          <button
            onClick={clearAll}
            className="ml-1 text-xs text-accent hover:underline"
          >
            Clear all
          </button>
        )}
      </div>

      {hasActive && (
        <div className="flex items-center gap-1.5 flex-wrap">
          {filters.status.map((v) => (
            <span
              key={v}
              className="inline-flex items-center gap-1 px-2 py-0.5 bg-surface border border-border text-text rounded-full text-xs"
            >
              {statusLabel(v)}
              <button onClick={() => removeChip('status', v)} className="hover:text-accent leading-none">
                <X size={10} />
              </button>
            </span>
          ))}
          {filters.priority.map((v) => (
            <span
              key={v}
              className="inline-flex items-center gap-1 px-2 py-0.5 bg-surface border border-border text-text rounded-full text-xs"
            >
              {v}
              <button onClick={() => removeChip('priority', v)} className="hover:text-accent leading-none">
                <X size={10} />
              </button>
            </span>
          ))}
          {filters.assignee.map((v) => (
            <span
              key={v}
              className="inline-flex items-center gap-1 px-2 py-0.5 bg-surface border border-border text-text rounded-full text-xs"
            >
              {assigneeLabel(v)}
              <button onClick={() => removeChip('assignee', v)} className="hover:text-accent leading-none">
                <X size={10} />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

export default FilterBar;
