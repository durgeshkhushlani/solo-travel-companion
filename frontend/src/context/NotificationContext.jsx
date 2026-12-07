import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { listConversations } from '../api/messages.js';
import { useAuth } from './AuthContext.jsx';

const POLL_MS = 15000;

// Total unread chat messages, so the Chat link in the top bar can show a badge from any page.
const NotificationContext = createContext({ unread: 0, refreshUnread: () => {} });

export function NotificationProvider({ children }) {
  const { user } = useAuth();
  const [unread, setUnread] = useState(0);

  const refreshUnread = useCallback(async () => {
    if (!user) return setUnread(0);
    try {
      const { items } = await listConversations();
      setUnread(items.reduce((sum, c) => sum + c.unread, 0));
    } catch {
      // The badge is a nicety; a failed check just leaves the last number.
    }
  }, [user]);

  useEffect(() => {
    refreshUnread();
    if (!user) return undefined;
    const timer = setInterval(refreshUnread, POLL_MS);
    window.addEventListener('focus', refreshUnread);
    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', refreshUnread);
    };
  }, [user, refreshUnread]);

  const value = useMemo(() => ({ unread, refreshUnread }), [unread, refreshUnread]);
  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
}

export const useNotifications = () => useContext(NotificationContext);
