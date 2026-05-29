import { useState, useEffect, useRef, useCallback } from 'react';
import { Bell } from 'lucide-react';
import { sdk } from '../../services/sdk';
import { getTenantSlug } from '../../utils/tenant';
import { getNotifications, markAsRead, markAllAsRead } from '../../api/notifications';

const formatRelativeTime = (isoString) => {
  const diff = Date.now() - new Date(isoString).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
};

const NotificationDropdown = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);
  const realtimeRef = useRef({ initialised: false, handler: null });

  const loadNotifications = useCallback(async () => {
    const res = await getNotifications();
    if (res.success) {
      setNotifications(res.data.notifications ?? []);
      setUnreadCount(res.data.unreadCount ?? 0);
    }
  }, []);

  useEffect(() => {
    loadNotifications();

    const notifHandler = (data) => {
      setNotifications((prev) => [data, ...prev]);
      setUnreadCount((c) => c + 1);
    };

    try {
      const tenantSlug = getTenantSlug();
      if (tenantSlug) {
        sdk.initRealtime(tenantSlug);
        sdk.realtime.connect();
        sdk.realtime.on('notification', notifHandler);
        realtimeRef.current = { initialised: true, handler: notifHandler };
      }
    } catch {
      // realtime unavailable — socket.io stubbed out in dev
    }

    return () => {
      try {
        if (realtimeRef.current.initialised) {
          sdk.realtime.off('notification', realtimeRef.current.handler);
          sdk.realtime.disconnect();
        }
      } catch {
        // ignore
      }
    };
  }, [loadNotifications]);

  useEffect(() => {
    const handler = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleMarkAsRead = async (id) => {
    await markAsRead(id);
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
    setUnreadCount((c) => Math.max(0, c - 1));
  };

  const handleMarkAllAsRead = async () => {
    await markAllAsRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className="relative text-text hover:text-text transition-colors"
        aria-label="Notifications"
      >
        <Bell size={20} />
        {unreadCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 h-4 min-w-4 flex items-center justify-center text-[10px] font-bold bg-red-500 text-white rounded-full px-0.5 pointer-events-none">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-80 bg-card border border-border rounded-xl shadow-custom z-50 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-border">
            <span className="font-semibold text-sm text-text">Notifications</span>
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllAsRead}
                className="text-xs text-accent hover:underline"
              >
                Mark all as read
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="py-8 text-center text-sm text-text opacity-50">
                No new notifications
              </div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  className={`flex gap-3 px-4 py-3 border-b border-border last:border-0 ${
                    !n.isRead ? 'bg-surface' : ''
                  }`}
                >
                  <div
                    className={`mt-1.5 h-2 w-2 rounded-full shrink-0 ${
                      !n.isRead ? 'bg-accent' : 'bg-transparent'
                    }`}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-text leading-snug">{n.message}</p>
                    <p className="text-xs text-text opacity-50 mt-0.5">
                      {formatRelativeTime(n.createdAt)}
                    </p>
                  </div>
                  {!n.isRead && (
                    <button
                      onClick={() => handleMarkAsRead(n.id)}
                      className="text-xs text-accent hover:underline shrink-0 self-start mt-0.5"
                    >
                      Read
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationDropdown;
