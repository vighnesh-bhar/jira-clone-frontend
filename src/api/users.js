import { sdk } from '../services/sdk';
import { withMockFallback, normalizeUser } from '../services/sdkHelpers';
import { mockUsersResponse } from './mockData';

export const fetchUsers = async (_orgId) => {
  return withMockFallback(
    async () => {
      const res = await sdk.users.listUsers();
      return (res.users ?? []).map(normalizeUser);
    },
    () => mockUsersResponse.data
  );
};

export const updateUserRole = async (userId, role) => {
  return withMockFallback(
    async () => {
      const user = await sdk.users.updateRole(String(userId), role);
      return normalizeUser(user);
    },
    () => ({ id: userId, role })
  );
};

export const deleteUser = async (userId) => {
  return withMockFallback(
    async () => {
      await sdk.users.deleteUser(String(userId));
      return { id: userId };
    },
    () => ({ id: userId })
  );
};

export const inviteUser = async (invitePayload) => {
  return withMockFallback(
    async () => {
      const res = await sdk.users.inviteUser(invitePayload.email, invitePayload.role ?? 'MEMBER');
      return res;
    },
    () => invitePayload
  );
};

export const checkInvite = async (token) => {
  return withMockFallback(
    async () => {
      const res = await sdk.users.checkInvite(token);
      return res;
    },
    () => { throw new Error('No mock for checkInvite'); }
  );
};

export const acceptInvite = async (token, password, name) => {
  return withMockFallback(
    async () => {
      const res = await sdk.users.acceptInvite(token, password, name);
      return res;
    },
    () => { throw new Error('No mock for acceptInvite'); }
  );
};
