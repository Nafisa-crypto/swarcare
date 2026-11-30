import { useState, useEffect } from 'react';
import axios from 'axios';
import { Bell, CheckCheck, Pill, Calendar, Activity, FileText } from 'lucide-react';
import { useApp } from '../context/AppContext';

const typeIcon = { medication: Pill, appointment: Calendar, monitoring: Activity, task: CheckCheck, care: FileText };
const typeColor = { medication: '#ede9fe', appointment: '#dbeafe', monitoring: '#dcfce7', task: '#fef9c3', care: '#fce7f3' };

export default function Notifications() {
  const { t, lang } = useApp();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('/api/notifications').then(r => setNotifications(r.data.notifications || [])).finally(() => setLoading(false));
  }, []);

  const markRead = async (id) => {
    await axios.patch(`/api/notifications/${id}/read`);
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
  };

  const markAllRead = async () => {
    await axios.patch('/api/notifications/read-all');
    setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
  };

  const unread = notifications.filter(n => !n.is_read).length;
  const locale = lang === 'hi' ? 'hi-IN' : lang === 'te' ? 'te-IN' : 'en-IN';

  return (
    <div>
      <div className="page-header">
        <h1>{t('notifTitle')}</h1>
        <p>{t('notifSubtitle')}</p>
      </div>

      <div className="alert alert-info" style={{ marginBottom: 20 }}>
        <Bell size={18} />
        <span>{t('notifNotice')}</span>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div style={{ fontWeight: 600 }}>{t('notifUnread', { count: unread })}</div>
        {unread > 0 && (
          <button className="btn btn-secondary btn-sm" onClick={markAllRead}><CheckCheck size={14} /> {t('notifMarkAll')}</button>
        )}
      </div>

      {loading ? <div className="loading-screen"><div className="spinner" /></div> :
        notifications.length === 0 ? (
          <div className="empty-state card">
            <Bell size={48} />
            <h3>{t('notifEmptyTitle')}</h3>
            <p>{t('notifEmptyDesc')}</p>
          </div>
        ) : (
          <div className="flex-col">
            {notifications.map(n => {
              const Icon = typeIcon[n.notification_type] || Bell;
              return (
                <div
                  key={n.id}
                  onClick={() => !n.is_read && markRead(n.id)}
                  style={{
                    display: 'flex', gap: 14, alignItems: 'flex-start', padding: 16,
                    background: n.is_read ? 'var(--surface)' : 'var(--primary-light)',
                    border: `1px solid ${n.is_read ? 'var(--border)' : 'var(--primary)'}`,
                    borderRadius: 10, cursor: n.is_read ? 'default' : 'pointer', transition: 'all 0.15s'
                  }}
                >
                  <div style={{ width: 40, height: 40, background: typeColor[n.notification_type] || '#f1f5f9', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Icon size={18} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: n.is_read ? 500 : 700, fontSize: 14 }}>{n.title}</div>
                    {n.body && <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>{n.body}</div>}
                    <div style={{ fontSize: 11, color: 'var(--text-light)', marginTop: 4 }}>{new Date(n.created_at).toLocaleString(locale)}</div>
                  </div>
                  {!n.is_read && <div style={{ width: 8, height: 8, background: 'var(--primary)', borderRadius: '50%', marginTop: 6, flexShrink: 0 }} />}
                </div>
              );
            })}
          </div>
        )}
    </div>
  );
}
