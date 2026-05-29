import { useEffect, useState, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { fetchTasksByProject, createTask, deleteTask, updateTask, getProjectWithMembers } from '../api/tasks';
import { listProjectMembers } from '../api/projects';
import KanbanBoard from '../components/KanbanBoard';
import TaskDetailPanel from '../components/TaskDetailPanel';
import AddTaskModal from '../components/AddTaskModal';
import FilterBar, { EMPTY_FILTERS, applyFilters } from '../components/FilterBar';
import { Plus } from 'lucide-react';
import { isViewer } from '../utils/roles';

const ProjectKanban = () => {
  const { id: projectId } = useParams();
  const user = useSelector((state) => state.auth.user);

  const isViewerUser = isViewer(user?.role);

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [teamMembers, setTeamMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedTask, setSelectedTask] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [filters, setFilters] = useState(EMPTY_FILTERS);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError('');

        const [projectRes, tasksRes, membersRes] = await Promise.all([
          getProjectWithMembers(projectId),
          fetchTasksByProject(projectId),
          listProjectMembers(projectId),
        ]);

        if (!projectRes.success) { setError('Failed to load project'); return; }
        setProject(projectRes.data);
        if (tasksRes.success) setTasks(tasksRes.data);
        if (membersRes.success) {
          setTeamMembers((membersRes.data ?? []).map((m) => ({ ...m, id: m.userId })));
        }
      } catch (err) {
        console.error('Error loading data:', err);
        setError('An error occurred while loading data');
      } finally {
        setLoading(false);
      }
    };

    if (projectId && user) loadData();
  }, [projectId, user]);

  const filteredTasks = useMemo(() => applyFilters(tasks, filters), [tasks, filters]);

  const handleSelectTask = (task) => setSelectedTask(task);
  const handleClosePanel = () => setSelectedTask(null);

  const handleAddTask = async (taskData) => {
    try {
      const response = await createTask(projectId, taskData);
      if (response.success) {
        setTasks((prev) => [...prev, response.data]);
        setShowAddModal(false);
      } else {
        setError('Failed to create task');
      }
    } catch (err) {
      console.error('Error creating task:', err);
      setError('Failed to create task');
    }
  };

  const handleUpdateTask = async (taskId, updates) => {
    try {
      const response = await updateTask(projectId, taskId, updates);
      if (response.success) {
        setTasks((prev) => prev.map((t) => (t.id === taskId ? response.data : t)));
        if (selectedTask?.id === taskId) setSelectedTask(response.data);
      } else {
        setError('Failed to update task');
      }
    } catch (err) {
      console.error('Error updating task:', err);
      setError('Failed to update task');
    }
  };

  const handleDeleteTask = async (taskId) => {
    try {
      const response = await deleteTask(projectId, taskId);
      if (response.success) {
        setTasks((prev) => prev.filter((t) => t.id !== taskId));
        setSelectedTask(null);
      } else {
        setError('Failed to delete task');
      }
    } catch (err) {
      console.error('Error deleting task:', err);
      setError('Failed to delete task');
    }
  };

  if (loading) return <div className="p-8">Loading project...</div>;
  if (error) return <div className="p-8 text-red-600">{error}</div>;
  if (!project) return <div className="p-8">Project not found</div>;

  return (
    <div className="space-y-4">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold">{project.name}</h1>
          <p className="mt-2 text-sm text-foreground-muted">{project.description}</p>
        </div>
        {!isViewerUser && (
          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded hover:bg-primary-hover transition-colors"
          >
            <Plus size={18} />
            Add Task
          </button>
        )}
      </div>

      {/* Filter bar */}
      <FilterBar
        filters={filters}
        onChange={setFilters}
        teamMembers={teamMembers}
        allUsers={teamMembers}
      />

      {/* Board + detail panel */}
      <div className="flex gap-4">
        {selectedTask && (
          <TaskDetailPanel
            task={selectedTask}
            project={project}
            teamMembers={teamMembers}
            onClose={handleClosePanel}
            onUpdate={handleUpdateTask}
            onDelete={handleDeleteTask}
            projectId={projectId}
            readOnly={isViewerUser}
          />
        )}
        <div className="flex-1 min-h-screen">
          <KanbanBoard
            tasks={filteredTasks}
            onTaskSelect={handleSelectTask}
            onTaskStatusChange={handleUpdateTask}
            readOnly={isViewerUser}
            teamMembers={teamMembers}
          />
        </div>
      </div>

      {showAddModal && (
        <AddTaskModal
          project={project}
          teamMembers={teamMembers}
          onClose={() => setShowAddModal(false)}
          onSubmit={handleAddTask}
        />
      )}
    </div>
  );
};

export default ProjectKanban;
