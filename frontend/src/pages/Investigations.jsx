import { useState, useEffect } from 'react';
import axios from 'axios';
import { Microscope, Plus, X, CheckCircle, AlertTriangle, Calendar, MapPin } from 'lucide-react';

export default function Investigations() {
  const [investigations, setInvestigations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ title: '', investigation_type: 'blood_test', scheduled_date: '', location: '', preparation_instructions: '', documents_to_bring: '' });

  useEffect(() => {
    axios.get('/api/investigations').then(r => setInvestigations(r.data.investigations || [])).finally(() => setLoading(false));
  }, []);

  const handleAdd = async () => {
    const payload = { ...form, documents_to_bring: form.documents_to_bring ? form.documents_to_bring.split('\n').filter(Boolean) : [] };
    const r = await axios.post('/api/investigations', payload);
    setInvestigations(prev => [...prev, r.data]);
    setShowAdd(false);
    setForm({ title: '', investigation_type: 'blood_test', scheduled_date: '', location: '', preparation_instructions: '', documents_to_bring: '' });
  };

  const typeColors = { blood_test: '#fee2e2', imaging: '#dbeafe', biopsy: '#fce7f3', other: '#f1f5f9' };
  const typeEmojis = { blood_test: '🩸', imaging: '🔬', biopsy: '🧪', other: '📋' };

  return (
    <div>
      <div className="page-header">
        <h1>Investigation Preparation</h1>
        <p>Upcoming tests and investigations with preparation instructions from your verified documents.</p>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
        <button className="btn btn-primary btn-sm" onClick={() => setShowAdd(true)}><Plus size={14} /> Add Investigation</button>
      </div>

      {loading ? <div className="loading-screen"><div className="spinner" /></div> :
        investigations.length === 0 ? (
          <div className="empty-state card">
            <Microscope size={48} />
            <h3>No investigations scheduled</h3>
            <p>Your upcoming tests and investigations will appear here.</p>
          </div>
        ) : (
          <div className="flex-col">
            {investigations.map(inv => (
              <div key={inv.id} className="card">
                <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                  <div style={{ width: 50, height: 50, background: typeColors[inv.investigation_type] || '#f1f5f9', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, flexShrink: 0 }}>
                    {typeEmojis[inv.investigation_type] || '📋'}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                      <div style={{ fontWeight: 700, fontSize: 16 }}>{inv.title}</div>
                      <span className={`badge ${inv.status === 'upcoming' ? 'badge-blue' : 'badge-green'}`}>{inv.status}</span>
                      {inv.requires_confirmation && <span className="badge badge-yellow">⚠ Confirm Required</span>}
                    </div>
                    <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', fontSize: 13, color: 'var(--text-muted)', marginBottom: 10 }}>
                      {inv.scheduled_date && <span><Calendar size={13} style={{ marginRight: 4, verticalAlign: 'middle' }} />{inv.scheduled_date}</span>}
                      {inv.location && <span><MapPin size={13} style={{ marginRight: 4, verticalAlign: 'middle' }} />{inv.location}</span>}
                    </div>

                    {inv.preparation_instructions && (
                      <div style={{ background: '#fef9c3', border: '1px solid #fcd34d', borderRadius: 8, padding: 12, marginBottom: 10 }}>
                        <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 6 }}>📋 Preparation Instructions</div>
                        <div style={{ fontSize: 13 }}>{inv.preparation_instructions}</div>
                      </div>
                    )}

                    {inv.documents_to_bring && inv.documents_to_bring.length > 0 && (
                      <div style={{ background: '#dbeafe', borderRadius: 8, padding: 12 }}>
                        <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 6 }}>📁 Documents to Bring</div>
                        {(Array.isArray(inv.documents_to_bring) ? inv.documents_to_bring : [inv.documents_to_bring]).map((d, i) => (
                          <div key={i} style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}>
                            <CheckCircle size={12} color="#1e3a8a" /> {d}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

      {showAdd && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title">Add Investigation</div>
              <button className="btn btn-secondary btn-sm btn-icon" onClick={() => setShowAdd(false)}><X size={16} /></button>
            </div>
            <div className="flex-col">
              <div className="form-group">
                <label className="form-label">Test / Investigation Name *</label>
                <input className="form-control" placeholder="e.g. Complete Blood Count" value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Type</label>
                <select className="form-control" value={form.investigation_type} onChange={e => setForm(p => ({ ...p, investigation_type: e.target.value }))}>
                  <option value="blood_test">Blood Test</option>
                  <option value="imaging">Imaging (X-Ray / MRI / CT)</option>
                  <option value="biopsy">Biopsy / Pathology</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Scheduled Date</label>
                  <input type="date" className="form-control" value={form.scheduled_date} onChange={e => setForm(p => ({ ...p, scheduled_date: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Location / Centre</label>
                  <input className="form-control" placeholder="e.g. City Diagnostic Centre" value={form.location} onChange={e => setForm(p => ({ ...p, location: e.target.value }))} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Preparation Instructions</label>
                <textarea className="form-control" rows={3} placeholder="e.g. Fast for 8 hours. Drink water only." value={form.preparation_instructions} onChange={e => setForm(p => ({ ...p, preparation_instructions: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Documents to Bring (one per line)</label>
                <textarea className="form-control" rows={3} placeholder="Doctor's prescription&#10;Previous test reports" value={form.documents_to_bring} onChange={e => setForm(p => ({ ...p, documents_to_bring: e.target.value }))} />
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button className="btn btn-primary" onClick={handleAdd} disabled={!form.title}>Save</button>
                <button className="btn btn-secondary" onClick={() => setShowAdd(false)}>Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
