import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useParams, useNavigate, Navigate } from 'react-router-dom';
import { isAdmin } from '../utils/roles';
import {
  getProjectById,
  updateProject,
  archiveProject,
  addProjectMember,
  removeProjectMember,
  listProjectMembers,
  fetchProjectStats,
} from '../api/projects';
import { fetchUsers } from '../api/users';
import { Trash2, Plus } from 'lucide-react';
import DeleteConfirmModal from '../components/ui/DeleteConfirmModal';

const ProjectSettings = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);

  const [project, setProject] = useState(null);
  const [projectStats, setProjectStats] = useState(null);
  const [projectMembers, setProjectMembers] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [editData, setEditData] = useState({ name: '', description: '' });
  const [selectedUser, setSelectedUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [archiveModal, setArchiveModal] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [projectRes, usersRes, membersRes, statsRes] = await Promise.all([
          getProjectById(id),
          fetchUsers(user?.orgId),
          listProjectMembers(id),
          fetchProjectStats(id),
        ]);

        if (projectRes.success && projectRes.data) {
          setProject(projectRes.data);
          setEditData({
            name: projectRes.data.name,
            description: projectRes.data.description,
          });
        }

        if (usersRes.success) {
          setAllUsers(usersRes.data || []);
        }

        if (membersRes.success) {
          setProjectMembers(membersRes.data || []);
        }

        if (statsRes.success) {
          setProjectStats(statsRes.data);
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
  }, [id, user]);

  const handleEditSave = async () => {
    try {
      const response = await updateProject(project.id, {
        name: editData.name,
        description: editData.description,
      });
      if (response.success) {
        setProject((prev) => ({ ...prev, name: editData.name, description: editData.description }));
        setEditMode(false);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleAddMember = async () => {
    if (!selectedUser) return;

    try {
      const response = await addProjectMember(project.id, selectedUser.id, 'MEMBER');
      if (response.success) {
        setProjectMembers((prev) => [
          ...prev,
          { userId: selectedUser.id, name: selectedUser.name, email: selectedUser.email, role: 'MEMBER' },
        ]);
        setSelectedUser(null);
        setSearchTerm('');
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleRemoveMember = async (userId) => {
    try {
      const response = await removeProjectMember(project.id, userId);
      if (response.success) {
        setProjectMembers((prev) => prev.filter((m) => m.userId !== userId));
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleArchiveProject = async () => {
    try {
      const response = await archiveProject(project.id);
      if (response.success) {
        navigate('/projects');
      }
    } catch (error) {
      console.error(error);
    }
  };

  const memberUserIds = new Set(projectMembers.map((m) => m.userId));

  const availableMembers = allUsers.filter((u) => !memberUserIds.has(u.id));

  const filteredMembers = availableMembers.filter(
    (u) =>
      u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (!isAdmin(user?.role)) return <Navigate to={`/projects/${id}/board`} replace />;

  if (loading) {
    return <div>Loading project...</div>;
  }

  if (!project) {
    return <div>Project not found.</div>;
  }

  const totalTasks = projectStats?.totalTasks ?? project.taskCount ?? 0;
  const completedTasks = projectStats?.completedTasks ?? 0;
  const completionRate = projectStats?.completionRate ?? 0;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold">{project.name}</h1>
          <p className="mt-2 text-sm text-foreground-muted">
            Project settings and member management
          </p>
        </div>
        <button
          onClick={() => navigate('/projects')}
          className="rounded border border-border px-4 py-2 text-sm text-text hover:bg-muted"
        >
          Back to Projects
        </button>
      </div>

      {/* Task Completion Progress */}
      <div className="rounded-lg border border-border bg-background p-6">
        <h2 className="text-lg font-semibold mb-4">Task Completion</h2>
        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-foreground-muted">
              {completedTasks} of {totalTasks} tasks completed
            </span>
            <span className="font-semibold">{Math.round(completionRate)}%</span>
          </div>
          <div className="w-full h-3 bg-surface rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-500"
              style={{ width: `${completionRate}%` }}
            />
          </div>
        </div>
      </div>

      {/* Project Details */}
      <div className="rounded-lg border border-border bg-background p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Project Details</h2>
          <button
            onClick={() => setEditMode(!editMode)}
            className="rounded bg-blue-600 px-3 py-2 text-sm text-white hover:bg-blue-700"
          >
            {editMode ? 'Cancel' : 'Edit'}
          </button>
        </div>

        {editMode ? (
          <div className="space-y-4">
            <label className="space-y-2 text-sm">
              <span>Project Name</span>
              <input
                type="text"
                value={editData.name}
                onChange={(e) =>
                  setEditData((prev) => ({ ...prev, name: e.target.value }))
                }
                className="w-full rounded border border-border px-3 py-2 text-text"
              />
            </label>

            <label className="space-y-2 text-sm">
              <span>Description</span>
              <textarea
                value={editData.description}
                onChange={(e) =>
                  setEditData((prev) => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
                className="w-full rounded border border-border px-3 py-2 text-text"
                rows="3"
              />
            </label>

            <div className="flex justify-end gap-2">
              <button
                onClick={() => {
                  setEditMode(false);
                  setEditData({
                    name: project.name,
                    description: project.description,
                  });
                }}
                className="rounded border border-border px-4 py-2 text-sm text-text hover:bg-muted"
              >
                Cancel
              </button>
              <button
                onClick={handleEditSave}
                className="rounded bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary-hover"
              >
                Save Changes
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-medium text-foreground-muted">
                Name
              </h3>
              <p className="mt-1 text-text">{project.name}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-foreground-muted">
                Description
              </h3>
              <p className="mt-1 text-text">{project.description}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-foreground-muted">
                Key Prefix
              </h3>
              <p className="mt-1 font-mono text-text">{project.key}</p>
            </div>
          </div>
        )}
      </div>

      {/* Project Members */}
      <div className="rounded-lg border border-border bg-background p-6">
        <h2 className="text-lg font-semibold mb-4">Project Members</h2>

        {/* Add Member Section */}
        <div className="mb-6 space-y-3 p-4 bg-surface rounded">
          <h3 className="text-sm font-medium">Add Member</h3>
          <div className="flex gap-2">
            <div className="flex-1 relative">
              <input
                type="text"
                placeholder="Search by name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded border border-border px-3 py-2 text-sm text-text"
              />
              {searchTerm && filteredMembers.length > 0 && (
                <div className="absolute top-full left-0 right-0 z-10 mt-1 rounded border border-border bg-background shadow-lg max-h-40 overflow-y-auto">
                  {filteredMembers.map((u) => (
                    <button
                      key={u.id}
                      onClick={() => {
                        setSelectedUser(u);
                        setSearchTerm('');
                      }}
                      className="w-full text-left px-3 py-2 text-sm hover:bg-surface text-text"
                    >
                      {u.name} ({u.email}) — {u.role}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {selectedUser && (
              <div className="flex items-center gap-2 rounded border border-border bg-surface px-3 py-2 text-sm text-text">
                <span className="font-medium">{selectedUser.name}</span>
                <span className="text-foreground-muted">·</span>
                <span className="text-foreground-muted">{selectedUser.role}</span>
              </div>
            )}

            <button
              onClick={handleAddMember}
              disabled={!selectedUser}
              className="inline-flex items-center gap-2 rounded bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary-hover disabled:opacity-50"
            >
              <Plus size={16} />
              Add
            </button>
          </div>
        </div>

        {/* Members List */}
        <div className="space-y-2">
          {projectMembers.length === 0 ? (
            <p className="text-sm text-foreground-muted">
              No members assigned to this project.
            </p>
          ) : (
            projectMembers.map((member) => (
              <div
                key={member.userId}
                className="flex items-center justify-between rounded border border-border bg-surface p-3"
              >
                <div>
                  <p className="text-sm font-medium text-text">{member.name}</p>
                  <p className="text-xs text-foreground-muted">{member.email}</p>
                  <p className="text-xs text-foreground-muted capitalize">{member.role?.toLowerCase()}</p>
                </div>
                <button
                  onClick={() => handleRemoveMember(member.userId)}
                  className="inline-flex items-center gap-2 rounded bg-red-600 px-3 py-2 text-white hover:bg-red-700"
                >
                  <Trash2 size={16} />
                  Remove
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Archive Project */}
      <div className="rounded-lg border border-border bg-background p-6">
        <h2 className="text-lg font-semibold mb-4">Archive Project</h2>
        <p className="text-sm text-foreground-muted mb-4">
          Archived projects will no longer appear in the main projects list. You
          can view them by enabling the "Show archived projects" filter.
        </p>
        <button
          onClick={() => setArchiveModal(true)}
          className="rounded bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
        >
          Archive Project
        </button>
      </div>

      <DeleteConfirmModal
        isOpen={archiveModal}
        title="Archive Project"
        message={`Are you sure you want to archive "${project.name}"? You can unarchive it later.`}
        onConfirm={handleArchiveProject}
        onCancel={() => setArchiveModal(false)}
      />
    </div>
  );
};

export default ProjectSettings;
