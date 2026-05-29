/**
 * Tries the SDK call first. On any error (network, 4xx, 5xx), logs a warning
 * and falls back to the mock data function.
 * Both paths return { success: true, data } so callers are unaffected.
 */
export const withMockFallback = async (sdkCall, mockFallback) => {
  try {
    const data = await sdkCall();
    return { success: true, data };
  } catch (err) {
    console.warn('[SDK] Falling back to mock:', err?.message ?? err);
    try {
      return { success: true, data: mockFallback() };
    } catch (mockErr) {
      return { success: false, error: mockErr.message, data: null };
    }
  }
};

// ─── Type normalizers ──────────────────────────────────────────────────────────
// These run only when the real backend responds. They convert the SDK's shapes
// (string UUIDs, displayName, OWNER/MEMBER roles) to the app's existing shapes.

export const normalizeUser = (u) => ({
  id: Number(u.id) || u.id,
  name: u.displayName ?? u.name ?? 'Unknown',
  email: u.email,
  role: u.role,
  orgId: u.tenantId ?? u.orgId ?? null,
  tenantSlug: u.tenantSlug ?? null,
});

const STATUS_FROM_BACKEND = {
  TODO: 'todo',
  IN_PROGRESS: 'in-progress',
  IN_REVIEW: 'in-review',
  DONE: 'done',
  CANCELLED: 'cancelled',
};

export const normalizeTask = (t) => ({
  id: t.id,
  title: t.title,
  description: t.description ?? '',
  status: STATUS_FROM_BACKEND[t.status] ?? t.status?.toLowerCase() ?? 'todo',
  priority: t.priority
    ? t.priority.charAt(0).toUpperCase() + t.priority.slice(1).toLowerCase()
    : 'Medium',
  assignee: t.assignee?.id ?? t.assigneeId ?? null,
  dueDate: t.dueDate ? t.dueDate.split('T')[0] : '',
  labels: t.labels ?? t.tags ?? [],
  activityLog: t.activityLog ?? [],
});

const ACTIVITY_TYPE_MAP = {
  STATUS_CHANGE: 'status_change',
  FIELD_CHANGE: 'field_change',
  COMMENT_ADDED: 'comment',
  ATTACHMENT_ADDED: 'attachment',
};

export const normalizeActivity = (a) => ({
  id: a.id,
  type: ACTIVITY_TYPE_MAP[a.type] ?? a.type?.toLowerCase(),
  timestamp: a.createdAt,
  userId: a.actor?.id,
  actorName: a.actor?.name ?? 'Unknown',
  field: a.field ?? null,
  data: {
    from: a.oldValue ?? null,
    to: a.newValue ?? null,
    body: a.comment?.body ?? null,
    id: a.comment?.id ?? a.attachment?.id ?? null,
    filename: a.attachment?.filename ?? null,
    url: a.attachment?.url ?? null,
  },
});

export const normalizeProject = (p) => ({
  id: p.id,
  name: p.name,
  description: p.description ?? '',
  key: p.keyPrefix ?? p.key ?? '',
  orgId: p.tenantId ?? p.orgId ?? null,
  archived: p.status === 'ARCHIVED' || p.isArchived === true,
  members: (p.members ?? []).map((m) => (typeof m === 'object' ? (m.userId ?? m.id) : m)),
  memberCount: p._count?.members ?? p.members?.length ?? 0,
  taskCount: p._count?.tasks ?? p.taskList?.length ?? 0,
  labels: p.tags ?? p.labels ?? [],
  taskList: (p.taskList ?? []).map(normalizeTask),
  sprints: p.sprints ?? [],
});
