import { useEffect, useState, useCallback, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { DragDropContext } from '@hello-pangea/dnd';
import { Plus, LayoutDashboard } from 'lucide-react';
import { fetchTasksByProject, getProjectWithMembers } from '../api/tasks';
import { listProjectMembers } from '../api/projects';
import { getSprints, createSprint, startSprint, completeSprint, assignTaskToSprint } from '../api/sprints';
import { isAdmin, isViewer } from '../utils/roles';
import BacklogSection from '../components/backlog/BacklogSection';
import SprintSection from '../components/backlog/SprintSection';
import CreateSprintModal from '../components/backlog/CreateSprintModal';
import StartSprintModal from '../components/backlog/StartSprintModal';
import CompleteSprintModal from '../components/backlog/CompleteSprintModal';
import FilterBar, { EMPTY_FILTERS, applyFilters } from '../components/FilterBar';

const INCOMPLETE_STATUSES = new Set(['backlog', 'todo', 'in-progress']);

const ProjectBacklog = () => {
  const { id: projectId } = useParams();
  const user = useSelector((state) => state.auth.user);
  const isAdminUser = isAdmin(user?.role);
  const isViewerUser = isViewer(user?.role);

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [sprints, setSprints] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState(EMPTY_FILTERS);

  const [showCreateSprint, setShowCreateSprint] = useState(false);
  const [sprintToStart, setSprintToStart] = useState(null);
  const [sprintToComplete, setSprintToComplete] = useState(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const [projectRes, tasksRes, sprintsRes, membersRes] = await Promise.all([
          getProjectWithMembers(projectId),
          fetchTasksByProject(projectId),
          getSprints(projectId),
          listProjectMembers(projectId),
        ]);
        if (!projectRes.success) { setError('Failed to load project'); return; }
        setProject(projectRes.data);
        const loadedTasks = tasksRes.data ?? [];
        const loadedSprints = (sprintsRes.data ?? []).map(s => ({
          ...s,
          taskIds: s.taskIds?.length
            ? s.taskIds
            : loadedTasks.filter(t => t.sprintId === s.id).map(t => t.id),
        }));
        setTasks(loadedTasks);
        setSprints(loadedSprints);
        if (membersRes.success) setAllUsers((membersRes.data ?? []).map((m) => ({ ...m, id: m.userId })));
      } catch {
        setError('Failed to load backlog');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [projectId]);

  // Apply filters to the task list; derived data uses filteredTasks
  const filteredTasks = useMemo(() => applyFilters(tasks, filters), [tasks, filters]);

  const sprintTaskIds = new Set(sprints.flatMap((s) => s.taskIds));

  const backlogTasks = filteredTasks.filter((t) => !sprintTaskIds.has(t.id));

  const getSprintTasks = useCallback(
    (sprint) => sprint.taskIds.map((id) => filteredTasks.find((t) => t.id === id)).filter(Boolean),
    [filteredTasks]
  );

  // --- Drag & drop ---

  const onDragEnd = useCallback(async ({ source, destination, draggableId }) => {
    if (isViewerUser) return;
    if (!destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    const taskId = draggableId;
    const targetSprintId = destination.droppableId === '__backlog__' ? null : destination.droppableId;
    const fromSprintId = source.droppableId === '__backlog__' ? null : source.droppableId;

    setSprints((prev) => {
      const next = prev.map((s) => ({ ...s, taskIds: [...s.taskIds] }));
      next.forEach((s) => { s.taskIds = s.taskIds.filter((id) => String(id) !== taskId); });
      if (targetSprintId) {
        const target = next.find((s) => s.id === targetSprintId);
        if (target) target.taskIds.splice(destination.index, 0, taskId);
      }
      return next;
    });

    if (!targetSprintId) {
      setTasks((prev) => prev.map((t) => (String(t.id) === taskId ? { ...t, status: 'backlog' } : t)));
    }

    await assignTaskToSprint(projectId, taskId, targetSprintId, fromSprintId);
  }, [projectId]);

  // --- Sprint actions ---

  const handleCreateSprint = useCallback(async (formData) => {
    const res = await createSprint(projectId, formData);
    if (res.success) {
      setSprints((prev) => [...prev, res.data]);
      setShowCreateSprint(false);
    }
  }, [projectId]);

  const handleStartSprint = useCallback(async () => {
    const res = await startSprint(projectId, sprintToStart.id);
    if (res.success) {
      setSprints((prev) => prev.map((s) =>
        s.id === res.data.id ? { ...res.data, taskIds: s.taskIds } : s
      ));
      setSprintToStart(null);
    }
  }, [projectId, sprintToStart]);

  const handleCompleteSprint = useCallback(async ({ moveToSprintId, newSprintName }) => {
    let targetId = moveToSprintId;
    if (moveToSprintId === '__new__') {
      const res = await createSprint(projectId, { name: newSprintName || 'Next Sprint' });
      if (!res.success) return;
      setSprints((prev) => [...prev, res.data]);
      targetId = res.data.id;
    }
    const res = await completeSprint(projectId, sprintToComplete.id, {
      moveToSprintId: targetId || null,
    });
    if (res.success) {
      const [tasksRes, sprintsRes] = await Promise.all([
        fetchTasksByProject(projectId),
        getSprints(projectId),
      ]);
      const refreshedTasks = tasksRes.data ?? [];
      const refreshedSprints = (sprintsRes.data ?? []).map(s => ({
        ...s,
        taskIds: s.taskIds?.length
          ? s.taskIds
          : refreshedTasks.filter(t => t.sprintId === s.id).map(t => t.id),
      }));
      setTasks(refreshedTasks);
      setSprints(refreshedSprints);
      setSprintToComplete(null);
    }
  }, [projectId, sprintToComplete]);

  // --- Render ---

  if (loading) return <div className="p-8 text-foreground-muted">Loading backlog…</div>;
  if (error) return <div className="p-8 text-red-600">{error}</div>;
  if (!project) return <div className="p-8">Project not found</div>;

  const incompleteTasks = sprintToComplete
    ? getSprintTasks(sprintToComplete).filter((t) => INCOMPLETE_STATUSES.has(t.status))
    : [];

  const teamMembers = project?.members ?? [];

  return (
    <div className="space-y-6 pb-16">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm text-foreground-muted mb-1">
            <Link
              to={`/projects/${projectId}/board`}
              className="flex items-center gap-1 hover:text-primary transition-colors"
            >
              <LayoutDashboard size={14} />
              Board
            </Link>
            <span>/</span>
            <span className="text-text font-medium">Backlog</span>
          </div>
          <h1 className="text-3xl font-semibold">{project.name}</h1>
          <p className="mt-1 text-sm text-foreground-muted">{project.description}</p>
        </div>
        {isAdminUser && (
          <button
            onClick={() => setShowCreateSprint(true)}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded hover:bg-primary-hover transition-colors text-sm font-medium"
          >
            <Plus size={16} />
            Create Sprint
          </button>
        )}
      </div>

      {/* Filter bar */}
      <FilterBar
        filters={filters}
        onChange={setFilters}
        teamMembers={teamMembers}
        allUsers={allUsers}
      />

      {/* Drag-and-drop context */}
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="space-y-4">
          {[...sprints]
            .sort((a, b) => {
              if (a.status === 'completed' && b.status !== 'completed') return 1;
              if (b.status === 'completed' && a.status !== 'completed') return -1;
              return 0;
            })
            .map((sprint) => (
              <SprintSection
                key={sprint.id}
                sprint={sprint}
                tasks={getSprintTasks(sprint)}
                onStart={isAdminUser ? setSprintToStart : null}
                onComplete={isAdminUser ? setSprintToComplete : null}
                readOnly={isViewerUser}
              />
            ))}
          <BacklogSection tasks={backlogTasks} readOnly={isViewerUser} />
        </div>
      </DragDropContext>

      {showCreateSprint && (
        <CreateSprintModal
          onClose={() => setShowCreateSprint(false)}
          onSubmit={handleCreateSprint}
        />
      )}
      {sprintToStart && (
        <StartSprintModal
          sprint={sprintToStart}
          taskCount={getSprintTasks(sprintToStart).length}
          onClose={() => setSprintToStart(null)}
          onConfirm={handleStartSprint}
        />
      )}
      {sprintToComplete && (
        <CompleteSprintModal
          sprint={sprintToComplete}
          incompleteTasks={incompleteTasks}
          otherSprints={sprints.filter((s) => s.id !== sprintToComplete.id)}
          onClose={() => setSprintToComplete(null)}
          onConfirm={handleCompleteSprint}
        />
      )}
    </div>
  );
};

export default ProjectBacklog;
