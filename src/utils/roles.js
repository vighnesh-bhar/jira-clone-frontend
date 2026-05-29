export const isAdmin = (role) => role === 'OWNER' || role === 'ADMIN';

export const isViewer = (role) => role === 'VIEWER';

export const canEdit = (role) => !isViewer(role);
