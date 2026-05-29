import { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { fetchUsers, inviteUser } from '../api/users';
import { MailPlus, ChevronDown, Trash2, Copy, Check } from 'lucide-react';
import DeleteConfirmModal from '../components/ui/DeleteConfirmModal';

const ROLE_OPTIONS = ['OWNER', 'ADMIN', 'MEMBER', 'VIEWER'];
const INVITE_ROLE_OPTIONS = ['ADMIN', 'MEMBER', 'VIEWER'];
const ROLE_LABELS = {
  OWNER: 'Owner',
  ADMIN: 'Admin',
  MEMBER: 'Member',
  VIEWER: 'Viewer',
};
const ROLE_STYLES = {
  OWNER: 'bg-purple-500',
  ADMIN: 'bg-blue-500',
  MEMBER: 'bg-emerald-500',
  VIEWER: 'bg-slate-500',
};

const normalizeRole = (role) => {
  if (role === 'USER') return 'MEMBER';
  return role;
};

const SettingsTeam = () => {
  const user = useSelector((state) => state.auth.user);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showInvite, setShowInvite] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('MEMBER');
  const [inviteError, setInviteError] = useState('');
  const [inviteLoading, setInviteLoading] = useState(false);
  const [inviteLink, setInviteLink] = useState('');
  const [copied, setCopied] = useState(false);
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, userId: null, userEmail: '' });

  const isManager = useMemo(
    () => user && ['ADMIN', 'OWNER'].includes(user.role),
    [user]
  );

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const response = await fetchUsers(user?.orgId);
        if (response.success) {
          setUsers((response.data || []).map((entry) => ({
            ...entry,
            role: normalizeRole(entry.role),
          })));
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      loadUsers();
    }
  }, [user]);

  const handleRoleChange = (userId, newRole) => {
    setUsers((prevUsers) =>
      prevUsers.map((userItem) =>
        userItem.id === userId ? { ...userItem, role: newRole } : userItem
      )
    );
  };

  const handleDeleteUser = async (userId) => {
    const userToDelete = users.find((entry) => entry.id === userId);
    if (!userToDelete) return;

    setDeleteModal({
      isOpen: true,
      userId,
      userEmail: userToDelete.email,
    });
  };

  const handleConfirmDelete = () => {
    setUsers((prevUsers) =>
      prevUsers.filter((entry) => entry.id !== deleteModal.userId)
    );
    setDeleteModal({ isOpen: false, userId: null, userEmail: '' });
  };

  const handleCancelDelete = () => {
    setDeleteModal({ isOpen: false, userId: null, userEmail: '' });
  };

  const handleInviteToggle = () => {
    setShowInvite((state) => !state);
    setInviteError('');
    setInviteLink('');
  };

  const handleInviteSubmit = async (event) => {
    event.preventDefault();
    setInviteError('');

    if (!inviteEmail.trim()) {
      setInviteError('Please enter an email address.');
      return;
    }

    const normalizedEmail = inviteEmail.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(normalizedEmail)) {
      setInviteError('Please enter a valid email address.');
      return;
    }

    setInviteLoading(true);
    try {
      const response = await inviteUser({ email: normalizedEmail, role: inviteRole });
      if (response.success) {
        const token = response.data?.devToken;
        setInviteLink(token ? `${window.location.origin}/invite/${token}` : '');
        setInviteEmail('');
        setInviteRole('MEMBER');
        setShowInvite(false);
      } else {
        setInviteError(response.error || 'Failed to send invite. Please try again.');
      }
    } catch (err) {
      setInviteError(err?.message || 'Failed to send invite. Please try again.');
    } finally {
      setInviteLoading(false);
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(inviteLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback: select text in the input
    }
  };

  if (loading) {
    return <div>Loading team members...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold">Team</h1>
          <p className="mt-2 text-sm text-foreground-muted">
            Manage members of your organization.
          </p>
        </div>

        {isManager && (
          <button
            type="button"
            onClick={handleInviteToggle}
            className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded hover:bg-primary-hover transition-colors"
          >
            <MailPlus size={18} />
            Invite New User
          </button>
        )}
      </div>

      {!isManager && (
        <div className="rounded-lg border border-border bg-surface p-4 text-sm text-foreground-muted">
          This page is visible to all team members, but only Admin and Owner can invite, remove, or change roles.
        </div>
      )}

      {inviteLink && (
        <div className="rounded-lg border border-border bg-background p-4 shadow-sm">
          <p className="mb-2 text-sm font-medium text-text">Invite link generated — share it with the user:</p>
          <div className="flex items-center gap-2">
            <input
              readOnly
              value={inviteLink}
              className="flex-1 rounded border border-border bg-surface px-3 py-2 text-sm text-text"
            />
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 rounded border border-border px-3 py-2 text-sm hover:bg-muted"
            >
              {copied ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          <button
            type="button"
            onClick={() => setInviteLink('')}
            className="mt-2 text-xs text-foreground-muted hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {showInvite && (
        <form
          onSubmit={handleInviteSubmit}
          className="rounded-lg border border-border bg-background p-5 shadow-sm"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-2 text-sm">
              <span>Email</span>
              <input
                type="email"
                value={inviteEmail}
                onChange={(event) => setInviteEmail(event.target.value)}
                className="w-full rounded border border-border px-3 py-2 text-text"
                placeholder="user@example.com"
              />
            </label>
            <label className="space-y-2 text-sm">
              <span>Role</span>
              <select
                value={inviteRole}
                onChange={(event) => setInviteRole(event.target.value)}
                className="w-full rounded border border-border px-3 py-2 text-text"
              >
                {INVITE_ROLE_OPTIONS.map((role) => (
                  <option key={role} value={role}>
                    {ROLE_LABELS[role]}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {inviteError && (
            <div className="mt-3 rounded bg-red-100 px-3 py-2 text-sm text-red-800">
              {inviteError}
            </div>
          )}

          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowInvite(false)}
              className="rounded border border-border px-4 py-2 text-sm text-text hover:bg-muted"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={inviteLoading}
              className="rounded bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary-hover disabled:opacity-60"
            >
              {inviteLoading ? 'Sending…' : 'Send Invite'}
            </button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-lg border border-border bg-background shadow-sm">
        <table className="min-w-full divide-y divide-border text-left">
          <thead className="bg-surface-muted text-sm uppercase tracking-wider text-foreground-muted">
            <tr>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border bg-background">
            {users.map((userItem) => {
              const isSelf = userItem.id === user?.id;
              const role = ROLE_LABELS[userItem.role] || userItem.role;
              const roleStyle = ROLE_STYLES[userItem.role] || 'bg-slate-500';

              return (
                <tr key={userItem.id} className="hover:bg-surface/60">
                  <td className="px-4 py-4 text-sm text-text">
                    {userItem.email}
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <span className={`h-3.5 w-3.5 rounded-full ${roleStyle}`} />
                      {isManager && !isSelf ? (
                        <div className="relative inline-flex w-full max-w-45 items-center rounded border border-border bg-surface px-3 py-2 text-sm">
                          <select
                            value={userItem.role}
                            onChange={(event) => handleRoleChange(userItem.id, event.target.value)}
                            className="w-full bg-transparent text-sm outline-none"
                          >
                            {ROLE_OPTIONS.map((option) => (
                              <option key={option} value={option}>
                                {ROLE_LABELS[option]}
                              </option>
                            ))}
                          </select>
                          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground-muted" />
                        </div>
                      ) : (
                        <span className="text-sm text-text">{role}</span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-4 text-right text-sm">
                    {isManager && !isSelf ? (
                      <button
                        type="button"
                        onClick={() => handleDeleteUser(userItem.id)}
                        className="inline-flex items-center gap-2 rounded bg-red-600 px-3 py-2 text-white hover:bg-red-700"
                      >
                        <Trash2 size={16} />
                        Remove
                      </button>
                    ) : (
                      <span className="text-foreground-muted">{isSelf ? 'You' : 'Read only'}</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <DeleteConfirmModal
        isOpen={deleteModal.isOpen}
        title="Remove User"
        message={`Are you sure you want to remove ${deleteModal.userEmail}? This action cannot be undone.`}
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />
    </div>
  );
};

export default SettingsTeam;
