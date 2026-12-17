import { createContext, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const nowPlus = (hours) => new Date(Date.now() + hours * 60 * 60 * 1000).toISOString();
const sampleNotifications = [
  { id: 'sample-meeting-reminder', type: 'meeting', title: 'Meeting reminder', message: 'Sample: Team design sync begins tomorrow at 10:30 AM.', createdAt: nowPlus(-2), isSample: true, read: false, archived: false },
  { id: 'sample-task-complete', type: 'completion', title: 'A small win', message: 'Your grocery task was completed. Keep the momentum going.', taskId: 'task-3', createdAt: nowPlus(-4), isSample: true, read: true, archived: false },
  { id: 'sample-ai-suggestion', type: 'suggestion', title: 'AI productivity suggestion', message: 'Group short admin tasks together to protect a focused block for your roadmap review.', createdAt: nowPlus(-5), isSample: true, read: false, archived: false },
];

export const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState(sampleNotifications);
  const [readIds, setReadIds] = useState([]);
  const [dismissedIds, setDismissedIds] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const changedDuringLoad = useRef(false);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem('aiva.notifications.v1').then((stored) => {
      if (!active || !stored) return;
      const parsed = JSON.parse(stored);
      const storedNotifications = Array.isArray(parsed) ? parsed : parsed.notifications;
      if (Array.isArray(storedNotifications) && storedNotifications.length) setNotifications((current) => {
        if (!changedDuringLoad.current) return storedNotifications;
        const ids = new Set(current.map((item) => item.id));
        return [...current, ...storedNotifications.filter((item) => !ids.has(item.id))];
      });
      if (!Array.isArray(parsed)) { setReadIds(parsed.readIds || []); setDismissedIds(parsed.dismissedIds || []); }
    }).catch(() => {}).finally(() => { if (active) setLoaded(true); });
    return () => { active = false; };
  }, []);

  useEffect(() => { if (loaded) AsyncStorage.setItem('aiva.notifications.v1', JSON.stringify({ notifications, readIds, dismissedIds })).catch(() => {}); }, [loaded, notifications, readIds, dismissedIds]);
  const pushNotification = useCallback((notification) => {
    changedDuringLoad.current = true;
    const item = { ...notification, id: `notice-${Date.now()}-${Math.floor(Math.random() * 10000)}`, createdAt: new Date().toISOString(), isSample: false, read: false, archived: false };
    setNotifications((items) => [item, ...items]);
  }, []);
  const markRead = useCallback((id) => { setReadIds((ids) => ids.includes(id) ? ids : [...ids, id]); setNotifications((items) => items.map((item) => item.id === id ? { ...item, read: true } : item)); }, []);
  const archive = useCallback((id) => { setDismissedIds((ids) => ids.includes(id) ? ids : [...ids, id]); setReadIds((ids) => ids.includes(id) ? ids : [...ids, id]); setNotifications((items) => items.map((item) => item.id === id ? { ...item, archived: true, read: true } : item)); }, []);
  const archiveMany = useCallback((ids) => {
    const idSet = new Set(ids);
    setDismissedIds((current) => [...new Set([...current, ...ids])]);
    setReadIds((current) => [...new Set([...current, ...ids])]);
    setNotifications((items) => items.map((item) => idSet.has(item.id) ? { ...item, archived: true, read: true } : item));
  }, []);
  const value = useMemo(() => ({ notifications, readIds, dismissedIds, pushNotification, markRead, archive, archiveMany, unreadCount: notifications.filter((item) => !item.read && !item.archived).length }), [notifications, readIds, dismissedIds, pushNotification, markRead, archive, archiveMany]);
  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
}
