import { useState, useEffect } from 'react';
import axios from 'axios';
import { NavLink } from 'react-router-dom';
import { CheckCircle, Clock, AlertTriangle, XCircle, Pill, Activity, Scissors, Dumbbell, Utensils, Calendar, ChevronRight } from 'lucide-react';
import { useApp } from '../context/AppContext';

const taskTypeIcon = { medication: Pill, monitoring: Activity, dressing: Scissors, rehabilitation: Dumbbell, diet: Utensils, topical: '🧴', appointment: Calendar, investigation: '🔬' };
const taskTypeColor = { medication: '#ede9fe', monitoring: '#dbeafe', dressing: '#fce7f3', rehabilitation: '#ffedd5', diet: '#dcfce7', topical: '#fef9c3', appointment: '#e0f2fe', investigation: '#e0f2fe' };

export default function Dashboard() {
  const { t } = useApp();
  const [tasks, setTasks] = useState([]);
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(true);
  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    setLoading(true);
    Promise.all([
      axios.get(`/api/tasks?date=${today}`),
      axios.get('/api/tasks/summary'),
    ]).then(([tk, s]) => {
      setTasks(tk.data.tasks || []);
      setSummary(s.data || {});
    }).finally(() => setLoading(false));
  }, []);

  const handleTaskAction = async (taskId, status) => {
    await axios.patch(`/api/tasks/${taskId}`, { status });
    setTasks(prev => prev.map(tk => tk.id === taskId ? { ...tk, status } : tk));
    setSummary(prev => ({ ...prev, [status]: (prev[status] || 0) + 1, pending: Math.max(0, (prev.pending || 0) - 1) }));
  };

  const progress = summary.total ? Math.round((summary.completed / summary.total) * 100) : 0;
  const statusLabel = (s) => t(s) || s;

  return (
    <div>
      <div className="page-header">
        <h1>{t('dashTitle')}</h1>
        <p>{t('dashSubtitle')}</p>
      </div>

      {/* Summary stats */}
      <div className="grid-4 stats-grid" style={{ marginBottom: 24 }}>
        {[
          { label: t('totalTasks'), value: summary.total || 0, icon: Clock, color: '#dbeafe', iconColor: '#1e3a8a' },
          { label: t('completed'), value: summary.completed || 0, icon: CheckCircle, color: '#dcfce7', iconColor: '#166534' },
          { label: t('pending'), value: summary.pending || 0, icon: Clock, color: '#fef9c3', iconColor: '#854d0e' },
          { label: t('missed'), value: summary.missed || 0, icon: XCircle, color: '#fee2e2', iconColor: '#991b1b' },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div className="stat-icon" style={{ background: s.color }}>
              <s.icon size={22} color={s.iconColor} />
            </div>
            <div>
              <div className="stat-value">{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Progress bar */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div className="card-header">
          <div>
            <div className="card-title">{t('dailyProgress')}</div>
            <div className="card-subtitle">{t('tasksCompletedOf', { completed: summary.completed || 0, total: summary.total || 0 })}</div>
          </div>
          <span className="badge badge-blue">{progress}%</span>
        </div>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${progress}%`, background: progress >= 80 ? '#0e9f6e' : progress >= 50 ? '#d97706' : '#1a56db' }} />
        </div>
      </div>

      {/* Warning for missed tasks */}
      {(summary.missed || 0) > 0 && (
        <div className="alert alert-warning" style={{ marginBottom: 20 }}>
          <AlertTriangle size={18} />
          <div>
            <strong>{t('missedWarningTitle')}</strong> {t('missedWarningBody', { count: summary.missed })}
          </div>
        </div>
      )}

      {/* Task list */}
      <div className="card">
        <div className="card-header">
          <div className="card-title">{t('todaysTasks')}</div>
          <NavLink to="/care-plan" className="btn btn-secondary btn-sm">
            {t('viewCarePlan')} <ChevronRight size={14} />
          </NavLink>
        </div>

        {loading ? (
          <div className="loading-screen"><div className="spinner" /><p>{t('loading')}</p></div>
        ) : tasks.length === 0 ? (
          <div className="empty-state">
            <CheckCircle size={48} />
            <h3>{t('noTasksTitle')}</h3>
            <p>{t('noTasksDesc')}</p>
          </div>
        ) : (
          <div className="flex-col">
            {tasks.map(task => {
              const Icon = typeof taskTypeIcon[task.task_type] === 'string' ? null : taskTypeIcon[task.task_type];
              const emoji = typeof taskTypeIcon[task.task_type] === 'string' ? taskTypeIcon[task.task_type] : null;
              return (
                <div key={task.id} className={`task-item ${task.status}`}>
                  <div className="task-dot" style={{ background: task.status === 'completed' ? '#0e9f6e' : task.status === 'missed' ? '#e02424' : task.status === 'upcoming' ? '#1a56db' : '#d97706' }} />
                  <div className="task-type-icon" style={{ background: taskTypeColor[task.task_type] || '#f1f5f9' }}>
                    {Icon ? <Icon size={14} /> : emoji || '📋'}
                  </div>
                  <div className="task-time">{task.scheduled_time}</div>
                  <div className="task-title" style={{ textDecoration: task.status === 'completed' ? 'line-through' : 'none' }}>
                    {task.title}
                  </div>
                  <span className={`badge ${task.status === 'completed' ? 'badge-green' : task.status === 'missed' ? 'badge-red' : task.status === 'upcoming' ? 'badge-blue' : 'badge-yellow'}`}>
                    {statusLabel(task.status)}
                  </span>
                  <div className="task-actions">
                    {task.status === 'pending' && (
                      <>
                        <button className="btn btn-success btn-sm" onClick={() => handleTaskAction(task.id, 'completed')}>{t('doneBtn')}</button>
                        <button className="btn btn-secondary btn-sm" onClick={() => handleTaskAction(task.id, 'missed')}>{t('missBtn')}</button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Quick access */}
      <div className="grid-3" style={{ marginTop: 20 }}>
        {[
          { label: t('qaVoiceTitle'), desc: t('qaVoiceDesc'), path: '/voice', icon: '🎤', color: '#ede9fe' },
          { label: t('qaRecordsTitle'), desc: t('qaRecordsDesc'), path: '/records', icon: '📋', color: '#dbeafe' },
          { label: t('qaFollowUpTitle'), desc: t('qaFollowUpDesc'), path: '/follow-up', icon: '📅', color: '#dcfce7' },
        ].map(item => (
          <NavLink key={item.path} to={item.path} style={{ textDecoration: 'none' }}>
            <div className="card" style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ width: 42, height: 42, borderRadius: 10, background: item.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>{item.icon}</div>
              <div>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{item.label}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{item.desc}</div>
              </div>
            </div>
          </NavLink>
        ))}
      </div>
    </div>
  );
}
