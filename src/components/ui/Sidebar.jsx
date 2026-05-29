import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { House, User, ClipboardList, Zap } from 'lucide-react';
import { fetchProjects } from '../../api/projects';
import { getSprints } from '../../api/sprints';
import { isAdmin } from '../../utils/roles';

const daysRemaining = (endDate) => {
  if (!endDate) return null;
  return Math.ceil((new Date(endDate) - new Date()) / (1000 * 60 * 60 * 24));
};

const Sidebar = () => {
  const location = useLocation();
  const user = useSelector((state) => state.auth.user);
  const [activeSprints, setActiveSprints] = useState([]);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;

    (async () => {
      const projectsRes = await fetchProjects();
      if (cancelled) return;

      const projects = (projectsRes.data ?? projectsRes ?? []).filter((p) =>
        (p.members ?? []).some((m) => String(m) === String(user.id))
      );

      const entries = [];
      await Promise.all(
        projects.map(async (project) => {
          const sprintsRes = await getSprints(project.id);
          if (cancelled) return;
          const sprints = sprintsRes.data ?? sprintsRes ?? [];
          sprints.forEach((sprint) => {
            if (sprint.status === 'active') entries.push({ sprint, project });
          });
        })
      );

      if (!cancelled) setActiveSprints(entries);
    })();

    return () => { cancelled = true; };
  }, [user]);

  // Detect if we're inside a project view to show contextual backlog link
  const projectMatch = location.pathname.match(/^\/projects\/(\d+)\//);
  const currentProjectId = projectMatch ? projectMatch[1] : null;

  const linkClass = (path) =>
    `flex items-center gap-2 p-3 rounded-lg transition-colors ${
      location.pathname === path
        ? 'bg-primary text-primary-foreground'
        : 'hover:bg-primary-hover text-foreground-muted'
    }`;

  return (
    <aside className="w-50 bg-sidebar text-foreground-muted p-6 border-r border-accent-border flex flex-col gap-6">
      <div className="text-l font-bold">Navigation</div>

      <nav className="flex flex-col gap-2">
        <Link to="/" className={linkClass('/')}>
          <House size={16} className="shrink-0" />
          Home
        </Link>

        {isAdmin(user?.role) && (
          <Link to="/users" className={linkClass('/users')}>
            <User size={16} className="shrink-0" />
            Users
          </Link>
        )}

        <Link to="/projects" className={linkClass('/projects')}>
          <ClipboardList size={16} className="shrink-0" />
          Projects
        </Link>

        {/* Contextual backlog link when inside a project */}
        {currentProjectId && (
          <Link
            to={`/projects/${currentProjectId}/backlog`}
            className={linkClass(`/projects/${currentProjectId}/backlog`)}
          >
            <ClipboardList size={16} className="shrink-0" />
            Backlog
          </Link>
        )}
      </nav>

      {/* Active Sprint Indicator */}
      {activeSprints.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-foreground-muted">Active Sprints</p>
          {activeSprints.map(({ sprint, project }) => {
            const days = daysRemaining(sprint.endDate);
            return (
              <Link
                key={sprint.id}
                to={`/projects/${project.id}/backlog`}
                className="block rounded-lg border border-border bg-background p-3 hover:border-primary transition-colors"
              >
                <div className="flex items-center gap-1.5 mb-1">
                  <Zap size={11} className="text-amber-500 shrink-0" />
                  <span className="text-xs font-semibold text-text truncate">{sprint.name}</span>
                </div>
                <p className="text-xs text-foreground-muted truncate">{project.name}</p>
                {days !== null && (
                  <p className={`text-xs font-medium mt-1 ${days <= 2 ? 'text-red-500' : 'text-foreground-muted'}`}>
                    {days > 0 ? `${days}d remaining` : days === 0 ? 'Ends today' : 'Overdue'}
                  </p>
                )}
              </Link>
            );
          })}
        </div>
      )}
    </aside>
  );
};

export default Sidebar;
