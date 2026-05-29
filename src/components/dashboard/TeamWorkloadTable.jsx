import { Download } from 'lucide-react';

const exportToCSV = (rows) => {
  const header = ['Member', 'Assigned Tasks', 'Completed This Sprint', 'Overdue'];
  const lines = [
    header.join(','),
    ...rows.map(r =>
      [`"${r.name}"`, r.totalAssigned ?? 0, r.completed ?? 0, r.overdue ?? 0].join(','),
    ),
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'team-workload.csv';
  a.click();
  URL.revokeObjectURL(url);
};

const TeamWorkloadTable = ({ rows = [], loading }) => (
  <div className="border border-border rounded-lg bg-bg shadow-custom overflow-hidden">
    <div className="flex items-center justify-between px-4 py-3 border-b border-border">
      <h2 className="text-lg font-heading text-text-h">Team Workload</h2>
      <button
        onClick={() => exportToCSV(rows)}
        disabled={!rows.length}
        className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded border border-border text-text hover:bg-card disabled:opacity-40 transition-colors cursor-pointer disabled:cursor-not-allowed"
      >
        <Download size={14} />
        Export CSV
      </button>
    </div>
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-card">
            <th className="text-left px-4 py-2.5 text-text font-medium">Member</th>
            <th className="text-right px-4 py-2.5 text-text font-medium">Assigned</th>
            <th className="text-right px-4 py-2.5 text-text font-medium">Completed</th>
            <th className="text-right px-4 py-2.5 text-text font-medium">Overdue</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan={4} className="px-4 py-8 text-center text-text">
                Loading...
              </td>
            </tr>
          ) : !rows.length ? (
            <tr>
              <td colSpan={4} className="px-4 py-8 text-center text-text">
                No team data available
              </td>
            </tr>
          ) : (
            rows.map((row, i) => (
              <tr
                key={row.id ?? i}
                className="border-b border-border last:border-0 hover:bg-card transition-colors"
              >
                <td className="px-4 py-3 text-text-h font-medium">{row.name}</td>
                <td className="px-4 py-3 text-right text-text">{row.totalAssigned ?? '—'}</td>
                <td className="px-4 py-3 text-right text-text">{row.completed ?? '—'}</td>
                <td className="px-4 py-3 text-right">
                  <span
                    className={
                      (row.overdue ?? 0) > 0
                        ? 'text-red-500 font-semibold'
                        : 'text-text'
                    }
                  >
                    {row.overdue ?? '—'}
                  </span>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  </div>
);

export default TeamWorkloadTable;
