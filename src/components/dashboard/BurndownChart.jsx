import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

const BurndownChart = ({ data = [], dateRange }) => {
  const filtered = data.filter(point => {
    if (!dateRange?.startDate && !dateRange?.endDate) return true;
    const d = point.date;
    if (!d) return true;
    if (dateRange.startDate && d < dateRange.startDate) return false;
    if (dateRange.endDate && d > dateRange.endDate) return false;
    return true;
  });

  if (!filtered.length) {
    return (
      <div className="flex items-center justify-center h-52 text-text text-sm">
        No burndown data for selected range
      </div>
    );
  }

  const xKey = filtered[0]?.date ? 'date' : 'day';

  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={filtered} margin={{ top: 4, right: 16, left: -10, bottom: 4 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#c9bfe0" opacity={0.5} />
        <XAxis dataKey={xKey} tick={{ fontSize: 11, fill: '#7e5ab6' }} />
        <YAxis tick={{ fontSize: 11, fill: '#7e5ab6' }} />
        <Tooltip
          contentStyle={{ background: '#ebe4ff', border: '1px solid #c9bfe0', borderRadius: 6, fontSize: 12 }}
        />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <Line
          type="monotone"
          dataKey="ideal"
          stroke="#9b7bd1"
          strokeDasharray="6 3"
          dot={false}
          name="Ideal"
          strokeWidth={2}
        />
        <Line
          type="monotone"
          dataKey="remaining"
          stroke="#f97316"
          dot={false}
          name="Remaining"
          strokeWidth={2}
        />
      </LineChart>
    </ResponsiveContainer>
  );
};

export default BurndownChart;
