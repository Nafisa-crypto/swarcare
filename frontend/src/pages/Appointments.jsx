import { useState, useEffect } from 'react';
import axios from 'axios';
import { Calendar, MapPin, Clock, User, Plus, X, CheckCircle } from 'lucide-react';

export default function Appointments() {
  const [appts, setAppts] = useState([]);
  const [readiness, setReadiness] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('upcoming');
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ title:'', doctor:'', department:'', location:'', appointment_date:'', appointment_time:'', notes:'' });

  useEffect(() => {
    Promise.all([
      axios.get('/api/appointments'),
      axios.get('/api/appointments/readiness'),
    ]).then(([a, r]) => {
      setAppts(a.data.appointments || []);
      setReadiness(r.data);
    }).finally(() => setLoading(false));
  }, []);

  const handleAdd = async () => {
    const r = await axios.post('/api/appointments', form);
    setAppts(prev => [...prev, r.data]);
    setShowAdd(false);
    setForm({ title:'', doctor:'', department:'', location:'', appointment_date:'', appointment_time:'', notes:'' });
  };

  const filtered = appts.filter(a => a.status === tab || tab === 'all');

  return (
    <div>
      <div className="page-header">
        <h1>My Appointments & Follow-up</h1>
        <p>Manage your upcoming appointments and prepare for doctor visits.</p>
      </div>

      {/* Readiness summary */}
      {readiness && (
        <div className="card" style={{ marginBottom: 20, background: 'linear-gradient(135deg, #1a56db, #0e9f6e)', color: '#fff', border: 'none' }}>
          <div className="card-title" style={{ color: '#fff', marginBottom: 12 }}>📋 Follow-up Readiness Summary</div>
          <div className="grid-4">
            {[
              { label: 'Tasks Done', value: `${readiness.care_task_completion?.completed}/${readiness.care_task_completion?.total}` },
              { label: 'Missed Tasks', value: readiness.missed_tasks?.length || 0 },
              { label: 'Readings', value: readiness.monitoring_summary?.total_records || 0 },
              { label: 'Documents', value: readiness.documents_count || 0 },
            ].map(s => (
              <div key={s.label} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 24, fontWeight: 700 }}>{s.value}</div>
                <div style={{ fontSize: 12, opacity: 0.85 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <div className="tabs" style={{ margin: 0 }}>
          {[{ key:'upcoming',label:'Upcoming' },{ key:'completed',label:'Completed' },{ key:'all',label:'All' }].map(t => (
            <button key={t.key} className={`tab ${tab === t.key ? 'active' : ''}`} onClick={() => setTab(t.key)}>{t.label}</button>
          ))}
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => setShowAdd(true)}><Plus size={14} /> Add Appointment</button>
      </div>

      {loading ? <div className="loading-screen"><div className="spinner" /></div> :
        filtered.length === 0 ? (
          <div className="empty-state card"><Calendar size={48} /><h3>No appointments</h3><p>Add an appointment to track your follow-ups.</p></div>
        ) : (
          <div className="flex-col">
            {filtered.map(appt => (
              <div key={appt.id} className="card">
                <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                  <div style={{ width: 50, height: 50, background: '#dbeafe', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Calendar size={24} color="#1e3a8a" />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 4 }}>{appt.title}</div>
                    <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', fontSize: 13, color: 'var(--text-muted)' }}>
                      {appt.doctor && <span><User size={13} style={{ marginRight: 4 }} />{appt.doctor}</span>}
                      {appt.department && <span>🏥 {appt.department}</span>}
                      {appt.location && <span><MapPin size={13} style={{ marginRight: 4 }} />{appt.location}</span>}
                      <span><Clock size={13} style={{ marginRight: 4 }} />{appt.appointment_date} at {appt.appointment_time}</span>
                    </div>
                    {appt.notes && <div style={{ marginTop: 8, padding: '6px 10px', background: 'var(--bg)', borderRadius: 6, fontSize: 13 }}>📌 {appt.notes}</div>}
                  </div>
                  <span className={`badge ${appt.status === 'upcoming' ? 'badge-blue' : appt.status === 'completed' ? 'badge-green' : 'badge-gray'}`}>{appt.status}</span>
                </div>
              </div>
            ))}
          </div>
        )}

      {showAdd && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title">Add Appointment</div>
              <button className="btn btn-secondary btn-sm btn-icon" onClick={() => setShowAdd(false)}><X size={16} /></button>
            </div>
            <div className="flex-col">
              {[{ label:'Title *', key:'title', placeholder:'e.g. Follow-up with Dr. Sharma' }, { label:'Doctor', key:'doctor' }, { label:'Department', key:'department' }, { label:'Location', key:'location' }].map(f => (
                <div key={f.key} className="form-group">
                  <label className="form-label">{f.label}</label>
                  <input className="form-control" placeholder={f.placeholder} value={form[f.key]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} />
                </div>
              ))}
              <div className="grid-2">
                <div className="form-group"><label className="form-label">Date *</label><input type="date" className="form-control" value={form.appointment_date} onChange={e => setForm(p => ({ ...p, appointment_date: e.target.value }))} /></div>
                <div className="form-group"><label className="form-label">Time</label><input type="time" className="form-control" value={form.appointment_time} onChange={e => setForm(p => ({ ...p, appointment_time: e.target.value }))} /></div>
              </div>
              <div className="form-group"><label className="form-label">Notes</label><textarea className="form-control" rows={2} value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} /></div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button className="btn btn-primary" onClick={handleAdd} disabled={!form.title || !form.appointment_date}>Save</button>
                <button className="btn btn-secondary" onClick={() => setShowAdd(false)}>Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
