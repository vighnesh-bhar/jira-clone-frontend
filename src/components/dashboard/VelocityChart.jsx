import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

const VelocityChart = ({ data = [], dateRange }) => {
  const filtered = data.filter(sprint => {
    if (!dateRange?.startDate && !dateRange?.endDate) return true;
    const start = sprint.startDate;
    const end = sprint.endDate;
    if (!start && !end) return true;
    if (dateRange.endDate && start && start > dateRange.endDate) return false;
    if (dateRange.startDate && end && end < dateRange.startDate) return false;
    return true;
  });

  if (!filtered.length) {
    return (
      <div className="flex items-center justify-center h-52 text-text text-sm">
        No sprint data for selected range
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={filtered} margin={{ top: 4, right: 16, left: -10, bottom: 4 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#c9bfe0" opacity={0.5} />
        <XAxis dataKey="sprintName" tick={{ fontSize: 11, fill: '#7e5ab6' }} />
        <YAxis tick={{ fontSize: 11, fill: '#7e5ab6' }} />
        <Tooltip
          contentStyle={{ background: '#ebe4ff', border: '1px solid #c9bfe0', borderRadius: 6, fontSize: 12 }}
        />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <Bar dataKey="estimated" name="Estimated" fill="#9b7bd1" radius={[3, 3, 0, 0]} />
        <Bar dataKey="completed" name="Completed" fill="#22c55e" radius={[3, 3, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
};

export default VelocityChart;
