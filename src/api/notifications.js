import { sdk } from '../services/sdk';
import { withMockFallback } from '../services/sdkHelpers';
import { mockNotificationsResponse } from './mockData';

export const getNotifications = async () => {
  return withMockFallback(
    async () => sdk.notifications.getNotifications(),
    () => mockNotificationsResponse
  );
};

export const markAsRead = async (id) => {
  return withMockFallback(
    async () => sdk.notifications.markAsRead(id),
    () => ({ success: true, message: 'Marked as read' })
  );
};

export const markAllAsRead = async () => {
  return withMockFallback(
    async () => sdk.notifications.markAllAsRead(),
    () => ({ updated: 1 })
  );
};
