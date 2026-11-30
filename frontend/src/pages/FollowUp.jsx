import { useState, useEffect } from 'react';
import axios from 'axios';
import { Calendar, Microscope, MapPin, Clock, Plus, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function FollowUp() {
  const { t } = useApp();
  const [appointments, setAppointments] = useState([]);
  const [investigations, setInvestigations] = useState([]);
  const [readiness, setReadiness] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('upcoming');
  const [subTab, setSubTab] = useState('appointments');
  const [showAddAppt, setShowAddAppt] = useState(false);
  const [showAddInv, setShowAddInv] = useState(false);
  const [apptForm, setApptForm] = useState({ title: '', doctor: '', department: '', location: '', appointment_date: '', appointment_time: '', notes: '' });
  const [invForm, setInvForm] = useState({ title: '', investigation_type: 'blood_test', scheduled_date: '', location: '', preparation_instructions: '', documents_to_bring: '' });

  useEffect(() => {
    setLoading(true);
    Promise.all([
      axios.get('/api/appointments'),
      axios.get('/api/investigations'),
      axios.get('/api/appointments/readiness'),
    ]).then(([a, inv, r]) => {
      setAppointments(a.data.appointments || []);
      setInvestigations(inv.data.investigations || []);
      setReadiness(r.data);
    }).finally(() => setLoading(false));
  }, []);

  const handleAddAppt = async () => {
    const r = await axios.post('/api/appointments', apptForm);
    setAppointments(prev => [...prev, r.data]);
    setShowAddAppt(false);
    setApptForm({ title: '', doctor: '', department: '', location: '', appointment_date: '', appointment_time: '', notes: '' });
  };

  const handleAddInv = async () => {
    const payload = { ...invForm, documents_to_bring: invForm.documents_to_bring ? invForm.documents_to_bring.split('\n').filter(Boolean) : [] };
    const r = await axios.post('/api/investigations', payload);
    setInvestigations(prev => [...prev, r.data]);
    setShowAddInv(false);
    setInvForm({ title: '', investigation_type: 'blood_test', scheduled_date: '', location: '', preparation_instructions: '', documents_to_bring: '' });
  };

  const filteredAppts = appointments.filter(a => tab === 'all' || a.status === tab);
  const filteredInvs = investigations.filter(i => tab === 'all' || i.status === tab);

  return (
    <div>
      <div className="page-header">
        <h1>{t('fuTitle')}</h1>
        <p>{t('fuSubtitle')}</p>
      </div>

      {readiness && (
        <div className="card" style={{ marginBottom: 20, background: 'linear-gradient(135deg, #1e3a8a, #065f46)', color: '#fff', border: 'none' }}>
          <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 14, color: '#fff' }}>
            {t('fuReadiness')}
          </div>
          <div className="grid-4 stats-grid">
            {[
              { label: t('fuTasksDone'), value: `${readiness.care_task_completion?.completed || 0}/${readiness.care_task_completion?.total || 0}` },
              { label: t('fuMissedTasks'), value: readiness.missed_tasks?.length || 0, alert: (readiness.missed_tasks?.length || 0) > 0 },
              { label: t('fuReadingsTaken'), value: readiness.monitoring_summary?.total_records || 0 },
              { label: t('fuDocuments'), value: readiness.documents_count || 0 },
            ].map(s => (
              <div key={s.label} style={{ textAlign: 'center', padding: '10px', background: 'rgba(255,255,255,0.1)', borderRadius: 8 }}>
                <div style={{ fontSize: 26, fontWeight: 700, color: s.alert ? '#fcd34d' : '#fff' }}>{s.value}</div>
                <div style={{ fontSize: 12, opacity: 0.85, marginTop: 2 }}>{s.label}</div>
              </div>
            ))}
          </div>
          {readiness.missed_tasks?.length > 0 && (
            <div style={{ marginTop: 12, padding: 10, background: 'rgba(252,211,77,0.15)', borderRadius: 8, fontSize: 13 }}>
              ⚠️ {t('fuMissedTasks')}: {readiness.missed_tasks.map(tk => tk.title).join(', ')}
            </div>
          )}
          <div style={{ marginTop: 10, fontSize: 12, opacity: 0.75 }}>
            {t('fuDisclaimer')}
          </div>
        </div>
      )}

      <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap', alignItems: 'center' }}>
        <div className="tabs" style={{ margin: 0 }}>
          {[{ k: 'upcoming', l: t('upcoming') }, { k: 'completed', l: t('completed') }, { k: 'all', l: t('all') }].map(tb => (
            <button key={tb.k} className={`tab ${tab === tb.k ? 'active' : ''}`} onClick={() => setTab(tb.k)}>{tb.l}</button>
          ))}
        </div>
        <div style={{ flex: 1 }} />
        <button className="btn btn-secondary btn-sm" onClick={() => setShowAddInv(true)}><Plus size={14} /> {t('fuAddInv')}</button>
        <button className="btn btn-primary btn-sm" onClick={() => setShowAddAppt(true)}><Plus size={14} /> {t('fuAddAppt')}</button>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        {[{ k: 'appointments', l: `${t('fuAppointments')} (${filteredAppts.length})` }, { k: 'investigations', l: `${t('fuInvestigations')} (${filteredInvs.length})` }].map(tb => (
          <button key={tb.k} className={`btn ${subTab === tb.k ? 'btn-primary' : 'btn-secondary'} btn-sm`} onClick={() => setSubTab(tb.k)}>{tb.l}</button>
        ))}
      </div>

      {loading ? <div className="loading-screen"><div className="spinner" /></div> : (
        <>
          {subTab === 'appointments' && (
            filteredAppts.length === 0 ? (
              <div className="empty-state card"><Calendar size={48} /><h3>{t('fuNoAppts')}</h3><p>{t('fuNoApptsDesc')}</p></div>
            ) : (
              <div className="flex-col">
                {filteredAppts.map(appt => (
                  <div key={appt.id} className="card">
                    <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                      <div style={{ width: 50, height: 50, background: '#dbeafe', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <Calendar size={24} color="#1e3a8a" />
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 4 }}>{appt.title}</div>
                        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', fontSize: 13, color: 'var(--text-muted)' }}>
                          {appt.doctor && <span>👨‍⚕️ {appt.doctor}</span>}
                          {appt.department && <span>🏥 {appt.department}</span>}
                          {appt.location && <span><MapPin size={12} /> {appt.location}</span>}
                          {appt.appointment_date && <span><Clock size={12} /> {appt.appointment_date}{appt.appointment_time ? ` · ${appt.appointment_time}` : ''}</span>}
                        </div>
                        {appt.notes && (
                          <div style={{ marginTop: 10, padding: '8px 12px', background: 'var(--bg)', borderRadius: 8, fontSize: 13 }}>
                            📌 {appt.notes}
                          </div>
                        )}
                      </div>
                      <span className={`badge ${appt.status === 'upcoming' ? 'badge-blue' : appt.status === 'completed' ? 'badge-green' : 'badge-gray'}`}>{t(appt.status) || appt.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            )
          )}

          {subTab === 'investigations' && (
            filteredInvs.length === 0 ? (
              <div className="empty-state card"><Microscope size={48} /><h3>{t('fuNoInvs')}</h3><p>{t('fuNoInvsDesc')}</p></div>
            ) : (
              <div className="flex-col">
                {filteredInvs.map(inv => (
                  <div key={inv.id} className="card">
                    <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                      <div style={{ width: 50, height: 50, background: '#fee2e2', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, flexShrink: 0 }}>
                        {inv.investigation_type === 'blood_test' ? '🩸' : inv.investigation_type === 'imaging' ? '🔬' : '🧪'}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 4 }}>{inv.title}</div>
                        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', fontSize: 13, color: 'var(--text-muted)', marginBottom: 10 }}>
                          {inv.scheduled_date && <span><Calendar size={12} /> {inv.scheduled_date}</span>}
                          {inv.location && <span><MapPin size={12} /> {inv.location}</span>}
                        </div>
                        {inv.preparation_instructions && (
                          <div style={{ background: '#fef9c3', border: '1px solid #fcd34d', borderRadius: 8, padding: 12, marginBottom: 10, fontSize: 13 }}>
                            <strong>{t('fuPrep')}</strong> {inv.preparation_instructions}
                          </div>
                        )}
                        {inv.documents_to_bring && (Array.isArray(inv.documents_to_bring) ? inv.documents_to_bring : []).length > 0 && (
                          <div style={{ background: '#dbeafe', borderRadius: 8, padding: 10, fontSize: 13 }}>
                            <strong>{t('fuBring')}</strong>{' '}
                            {(Array.isArray(inv.documents_to_bring) ? inv.documents_to_bring : []).join(', ')}
                          </div>
                        )}
                      </div>
                      <span className={`badge ${inv.status === 'upcoming' ? 'badge-blue' : 'badge-green'}`}>{t(inv.status) || inv.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            )
          )}
        </>
      )}

      {showAddAppt && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title">{t('fuAddAppt')}</div>
              <button className="btn btn-secondary btn-sm btn-icon" onClick={() => setShowAddAppt(false)}><X size={16} /></button>
            </div>
            <div className="flex-col">
              {[{ label: 'Title *', key: 'title' }, { label: 'Doctor', key: 'doctor' }, { label: 'Department', key: 'department' }, { label: 'Location', key: 'location' }].map(f => (
                <div key={f.key} className="form-group">
                  <label className="form-label">{f.label}</label>
                  <input className="form-control" value={apptForm[f.key]} onChange={e => setApptForm(p => ({ ...p, [f.key]: e.target.value }))} />
                </div>
              ))}
              <div className="grid-2">
                <div className="form-group"><label className="form-label">Date *</label><input type="date" className="form-control" value={apptForm.appointment_date} onChange={e => setApptForm(p => ({ ...p, appointment_date: e.target.value }))} /></div>
                <div className="form-group"><label className="form-label">Time</label><input type="time" className="form-control" value={apptForm.appointment_time} onChange={e => setApptForm(p => ({ ...p, appointment_time: e.target.value }))} /></div>
              </div>
              <div className="form-group"><label className="form-label">{t('monNotes')}</label><textarea className="form-control" rows={2} value={apptForm.notes} onChange={e => setApptForm(p => ({ ...p, notes: e.target.value }))} /></div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button className="btn btn-primary" onClick={handleAddAppt} disabled={!apptForm.title || !apptForm.appointment_date}>{t('save')}</button>
                <button className="btn btn-secondary" onClick={() => setShowAddAppt(false)}>{t('cancel')}</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showAddInv && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title">{t('fuAddInv')}</div>
              <button className="btn btn-secondary btn-sm btn-icon" onClick={() => setShowAddInv(false)}><X size={16} /></button>
            </div>
            <div className="flex-col">
              <div className="form-group"><label className="form-label">Title *</label><input className="form-control" value={invForm.title} onChange={e => setInvForm(p => ({ ...p, title: e.target.value }))} /></div>
              <div className="form-group">
                <label className="form-label">Type</label>
                <select className="form-control" value={invForm.investigation_type} onChange={e => setInvForm(p => ({ ...p, investigation_type: e.target.value }))}>
                  <option value="blood_test">Blood Test</option>
                  <option value="imaging">Imaging</option>
                  <option value="biopsy">Biopsy</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div className="grid-2">
                <div className="form-group"><label className="form-label">Date</label><input type="date" className="form-control" value={invForm.scheduled_date} onChange={e => setInvForm(p => ({ ...p, scheduled_date: e.target.value }))} /></div>
                <div className="form-group"><label className="form-label">Location</label><input className="form-control" value={invForm.location} onChange={e => setInvForm(p => ({ ...p, location: e.target.value }))} /></div>
              </div>
              <div className="form-group"><label className="form-label">Preparation Instructions</label><textarea className="form-control" rows={3} value={invForm.preparation_instructions} onChange={e => setInvForm(p => ({ ...p, preparation_instructions: e.target.value }))} /></div>
              <div className="form-group"><label className="form-label">Documents to Bring</label><textarea className="form-control" rows={3} value={invForm.documents_to_bring} onChange={e => setInvForm(p => ({ ...p, documents_to_bring: e.target.value }))} /></div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button className="btn btn-primary" onClick={handleAddInv} disabled={!invForm.title}>{t('save')}</button>
                <button className="btn btn-secondary" onClick={() => setShowAddInv(false)}>{t('cancel')}</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
