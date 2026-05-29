import { PieChart, Pie, Cell } from 'recharts';

const FILLED = '#9b7bd1';
const EMPTY = '#e9e2ff';

const ProjectProgressCard = ({ projectName, completionRate = 0 }) => {
  const pct = Math.min(100, Math.max(0, Math.round(completionRate)));
  const chartData = [
    { name: 'Done', value: pct },
    { name: 'Left', value: 100 - pct },
  ];

  return (
    <div className="border border-border p-4 rounded-lg bg-bg shadow-custom flex flex-col items-center gap-1">
      <p
        className="text-xs font-heading text-text-h text-center leading-tight line-clamp-2 w-full"
        title={projectName}
      >
        {projectName}
      </p>
      <div className="relative w-24 h-24">
        <PieChart width={96} height={96}>
          <Pie
            data={chartData}
            cx={48}
            cy={48}
            innerRadius={28}
            outerRadius={44}
            startAngle={90}
            endAngle={-270}
            dataKey="value"
            stroke="none"
          >
            <Cell fill={FILLED} />
            <Cell fill={EMPTY} />
          </Pie>
        </PieChart>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-base font-bold text-text-h">{pct}%</span>
        </div>
      </div>
    </div>
  );
};

export default ProjectProgressCard;
