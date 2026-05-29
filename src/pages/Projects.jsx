import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchProjects, createProject } from '../api/projects';
import { Plus, Settings2, ClipboardList } from 'lucide-react';
import DeleteConfirmModal from '../components/ui/DeleteConfirmModal';
import { isAdmin } from '../utils/roles';

const Projects = () => {
  const user = useSelector((state) => state.auth.user);
  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showArchived, setShowArchived] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    key: '',
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        const projectsRes = await fetchProjects(user?.orgId, showArchived);
        if (projectsRes.success) {
          setProjects(projectsRes.data);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      loadData();
    }
  }, [user, showArchived]);

  const handleFormChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setFormErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.name.trim()) errors.name = 'Project name is required';
    if (!formData.description.trim()) errors.description = 'Description is required';
    if (!formData.key.trim()) errors.key = 'Key prefix is required';
    return errors;
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    const errors = validateForm();

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    try {
      const response = await createProject({
        ...formData,
        orgId: user?.orgId,
      });
      if (response.success) {
        setProjects((prev) => [...prev, response.data]);
        setFormData({ name: '', description: '', key: '' });
        setShowCreateForm(false);
      }
    } catch (error) {
      console.error(error);
    }
  };

  if (loading) {
    return <div>Loading projects...</div>;
  }

  const isAdminUser = isAdmin(user?.role);

  const displayedProjects = showArchived
    ? projects
    : projects.filter((p) => !p.archived);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold">Projects</h1>
          <p className="mt-2 text-sm text-foreground-muted">
            Manage projects in your organization.
          </p>
        </div>

        {isAdminUser && (
          <button
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded hover:bg-primary-hover transition-colors"
          >
            <Plus size={18} />
            New Project
          </button>
        )}
      </div>

      <div className="flex items-center gap-3">
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={showArchived}
            onChange={(e) => setShowArchived(e.target.checked)}
            className="rounded border border-border"
          />
          <span>Show archived projects</span>
        </label>
      </div>

      {showCreateForm && (
        <form
          onSubmit={handleCreateProject}
          className="rounded-lg border border-border bg-background p-5 shadow-sm"
        >
          <h2 className="text-lg font-semibold mb-4">Create New Project</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="space-y-2 text-sm">
              <span>Project Name *</span>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => handleFormChange('name', e.target.value)}
                className="w-full rounded border border-border px-3 py-2 text-text"
                placeholder="e.g., Mobile App"
              />
              {formErrors.name && (
                <p className="text-red-600 text-xs">{formErrors.name}</p>
              )}
            </label>

            <label className="space-y-2 text-sm">
              <span>Description *</span>
              <input
                type="text"
                value={formData.description}
                onChange={(e) => handleFormChange('description', e.target.value)}
                className="w-full rounded border border-border px-3 py-2 text-text"
                placeholder="e.g., Mobile app development"
              />
              {formErrors.description && (
                <p className="text-red-600 text-xs">{formErrors.description}</p>
              )}
            </label>

            <label className="space-y-2 text-sm">
              <span>Key Prefix *</span>
              <input
                type="text"
                value={formData.key}
                onChange={(e) =>
                  handleFormChange('key', e.target.value.toUpperCase())
                }
                className="w-full rounded border border-border px-3 py-2 text-text"
                placeholder="e.g., MOB"
                maxLength="10"
              />
              {formErrors.key && (
                <p className="text-red-600 text-xs">{formErrors.key}</p>
              )}
            </label>
          </div>

          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setShowCreateForm(false);
                setFormData({ name: '', description: '', key: '' });
                setFormErrors({});
              }}
              className="rounded border border-border px-4 py-2 text-sm text-text hover:bg-muted"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary-hover"
            >
              Create Project
            </button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-lg border border-border bg-background shadow-sm">
        <table className="min-w-full divide-y divide-border text-left">
          <thead className="bg-surface-muted text-sm uppercase tracking-wider text-foreground-muted">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Key</th>
              <th className="px-4 py-3">Members</th>
              <th className="px-4 py-3">Tasks</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border bg-background">
            {displayedProjects.map((project) => {
              return (
                <tr key={project.id} className="hover:bg-surface/60">
                  <td className="px-4 py-4">
                    <button
                      onClick={() => navigate(`/projects/${project.id}/board`)}
                      className="text-left hover:text-primary transition-colors"
                    >
                      <div className="text-sm font-medium text-text">
                        {project.name}
                      </div>
                      <p className="text-xs text-foreground-muted">
                        {project.description}
                      </p>
                    </button>
                  </td>
                  <td className="px-4 py-4 text-sm font-mono text-text">
                    {project.key}
                  </td>
                  <td className="px-4 py-4 text-sm text-text">
                    {project.memberCount ?? project.members?.length ?? 0}
                  </td>
                  <td className="px-4 py-4 text-sm text-text">
                    {project.taskCount ?? project.taskList?.length ?? 0} tasks
                  </td>
                  <td className="px-4 py-4 text-right">
                    <div className="inline-flex gap-2">
                      <button
                        onClick={() => navigate(`/projects/${project.id}/backlog`)}
                        className="inline-flex items-center gap-2 rounded border border-border bg-muted px-3 py-2 text-sm text-text hover:bg-surface"
                      >
                        <ClipboardList size={16} />
                        Backlog
                      </button>
                      {isAdminUser && (
                        <button
                          onClick={() => navigate(`/project/${project.id}/settings`)}
                          className="inline-flex items-center gap-2 rounded bg-blue-600 px-3 py-2 text-sm text-white hover:bg-blue-700"
                        >
                          <Settings2 size={16} />
                          Settings
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {displayedProjects.length === 0 && (
        <div className="rounded-lg border border-border bg-surface p-8 text-center">
          <p className="text-foreground-muted">
            {showArchived
              ? 'No archived projects found.'
              : 'No active projects. Create one to get started!'}
          </p>
        </div>
      )}
    </div>
  );
};

export default Projects;
