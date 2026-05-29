const DateRangePicker = ({ value, onChange }) => {
  const set = (field, val) => onChange({ ...value, [field]: val });

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <span className="text-sm text-text">From</span>
      <input
        type="date"
        value={value.startDate}
        onChange={e => set('startDate', e.target.value)}
        className="border border-border rounded px-2 py-1 text-sm bg-bg text-text focus:outline-none focus:border-primary"
      />
      <span className="text-sm text-text">to</span>
      <input
        type="date"
        value={value.endDate}
        onChange={e => set('endDate', e.target.value)}
        className="border border-border rounded px-2 py-1 text-sm bg-bg text-text focus:outline-none focus:border-primary"
      />
      {(value.startDate || value.endDate) && (
        <button
          onClick={() => onChange({ startDate: '', endDate: '' })}
          className="text-xs text-text hover:text-primary underline"
        >
          Clear
        </button>
      )}
    </div>
  );
};

export default DateRangePicker;
