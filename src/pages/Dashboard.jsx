import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { FolderOpen, ListTodo, Clock, AlertTriangle } from 'lucide-react';

import { fetchProjects } from '../api/projects';
import { fetchUsers } from '../api/users';
import {
  fetchTenantDashboard,
  fetchMyTasksDueToday,
  fetchBurndown,
  fetchVelocity,
  fetchAllUserStats,
  fetchAllProjectStats,
} from '../api/dashboard';

import StatCard from '../components/dashboard/StatCard';
import DateRangePicker from '../components/dashboard/DateRangePicker';
import BurndownChart from '../components/dashboard/BurndownChart';
import VelocityChart from '../components/dashboard/VelocityChart';
import ProjectProgressCard from '../components/dashboard/ProjectProgressCard';
import TeamWorkloadTable from '../components/dashboard/TeamWorkloadTable';

const Dashboard = () => {
  const user = useSelector(state => state.auth.user);

  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [dueTodayCount, setDueTodayCount] = useState(null);
  const [dueTodayLoading, setDueTodayLoading] = useState(true);

  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState(null);

  const [burndownData, setBurndownData] = useState([]);
  const [velocityData, setVelocityData] = useState([]);
  const [chartsLoading, setChartsLoading] = useState(false);

  const [projectsWithStats, setProjectsWithStats] = useState([]);
  const [progressLoading, setProgressLoading] = useState(true);

  const [workloadRows, setWorkloadRows] = useState([]);
  const [workloadLoading, setWorkloadLoading] = useState(true);

  const [dateRange, setDateRange] = useState({ startDate: '', endDate: '' });

  useEffect(() => {
    if (!user) return;

    const load = async () => {
      const [dashRes, projRes] = await Promise.all([
        fetchTenantDashboard(),
        fetchProjects(user.orgId),
      ]);

      if (dashRes.success) setStats(dashRes.data);
      setStatsLoading(false);

      const projs = projRes.success ? projRes.data : [];
      setProjects(projs);
      if (projs.length) setSelectedProjectId(projs[0].id);

      const [todayRes, projStatsRes, usersRes] = await Promise.all([
        fetchMyTasksDueToday(projs, user.id),
        fetchAllProjectStats(projs),
        fetchUsers(user.orgId),
      ]);

      setDueTodayCount(todayRes.success ? todayRes.data : null);
      setDueTodayLoading(false);

      setProjectsWithStats(projStatsRes.success ? projStatsRes.data : []);
      setProgressLoading(false);

      const users = usersRes.success ? usersRes.data : [];
      const workloadRes = await fetchAllUserStats(users);
      const rows = (workloadRes.success ? workloadRes.data : []).map(u => ({
        id: u.id,
        name: u.name,
        totalAssigned: u.stats?.totalAssigned ?? 0,
        completed: u.stats?.completed ?? 0,
        overdue: u.stats?.overdue ?? 0,
      }));
      setWorkloadRows(rows);
      setWorkloadLoading(false);
    };

    load();
  }, [user]);

  useEffect(() => {
    if (!selectedProjectId) return;

    const loadCharts = async () => {
      setChartsLoading(true);
      const [bdRes, velRes] = await Promise.all([
        fetchBurndown(selectedProjectId),
        fetchVelocity(selectedProjectId),
      ]);
      setBurndownData(bdRes.success ? (bdRes.data?.data ?? []) : []);
      setVelocityData(velRes.success ? (velRes.data?.sprints ?? []) : []);
      setChartsLoading(false);
    };

    loadCharts();
  }, [selectedProjectId]);

  const selectedProject = projects.find(p => String(p.id) === String(selectedProjectId));

  return (
    <div>
      <h1 className="text-3xl font-heading text-text-h mb-6">Dashboard</h1>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          title="Active Projects"
          value={stats?.activeProjects}
          loading={statsLoading}
          icon={FolderOpen}
        />
        <StatCard
          title="Open Tasks"
          value={stats?.openTasks}
          loading={statsLoading}
          icon={ListTodo}
        />
        <StatCard
          title="My Tasks Due Today"
          value={dueTodayCount}
          loading={dueTodayLoading}
          icon={Clock}
        />
        <StatCard
          title="Overdue Tasks"
          value={stats?.overdueTasks}
          loading={statsLoading}
          icon={AlertTriangle}
          accent
        />
      </div>

      {/* Analytics Controls */}
      <div className="flex flex-wrap items-center gap-4 mb-6 p-4 border border-border rounded-lg bg-bg shadow-custom">
        <div className="flex items-center gap-2">
          <label className="text-sm text-text font-medium">Project:</label>
          <select
            value={selectedProjectId != null ? String(selectedProjectId) : ''}
            onChange={e => {
              const proj = projects.find(p => String(p.id) === e.target.value);
              setSelectedProjectId(proj?.id ?? null);
            }}
            className="border border-border rounded px-2 py-1 text-sm bg-bg text-text focus:outline-none focus:border-primary"
          >
            {!projects.length && <option value="">Loading...</option>}
            {projects.map(p => (
              <option key={p.id} value={String(p.id)}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
        <DateRangePicker value={dateRange} onChange={setDateRange} />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="border border-border rounded-lg bg-bg shadow-custom p-4">
          <h2 className="text-base font-heading text-text-h mb-3">
            Burndown Chart
            {selectedProject && (
              <span className="text-sm font-normal text-text ml-2">— {selectedProject.name}</span>
            )}
          </h2>
          {chartsLoading ? (
            <div className="h-52 flex items-center justify-center text-text text-sm">
              Loading...
            </div>
          ) : (
            <BurndownChart data={burndownData} dateRange={dateRange} />
          )}
        </div>

        <div className="border border-border rounded-lg bg-bg shadow-custom p-4">
          <h2 className="text-base font-heading text-text-h mb-3">
            Velocity Chart
            {selectedProject && (
              <span className="text-sm font-normal text-text ml-2">— {selectedProject.name}</span>
            )}
          </h2>
          {chartsLoading ? (
            <div className="h-52 flex items-center justify-center text-text text-sm">
              Loading...
            </div>
          ) : (
            <VelocityChart data={velocityData} dateRange={dateRange} />
          )}
        </div>
      </div>

      {/* Project Progress */}
      <div className="mb-8">
        <h2 className="text-lg font-heading text-text-h mb-4">Project Progress</h2>
        {progressLoading ? (
          <p className="text-text text-sm">Loading...</p>
        ) : !projectsWithStats.length ? (
          <p className="text-text text-sm">No projects found.</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {projectsWithStats.map(p => (
              <ProjectProgressCard
                key={p.id}
                projectName={p.name}
                completionRate={p.stats?.completionRate ?? 0}
              />
            ))}
          </div>
        )}
      </div>

      {/* Team Workload */}
      <TeamWorkloadTable rows={workloadRows} loading={workloadLoading} />
    </div>
  );
};

export default Dashboard;
