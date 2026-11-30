import { useState, useEffect } from 'react';
import axios from 'axios';
import { BookOpen, Volume2, ChevronDown, ChevronUp, Plus, X, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function CareGuides() {
  const { t, speak } = useApp();
  const [guides, setGuides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState({});
  const [tab, setTab] = useState('all');
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ title: '', guide_type: 'procedure', steps: '', safety: '', source: '' });

  const TYPE_META = {
    procedure: { emoji: '🩹', color: '#fce7f3', label: t('cgProcedures') },
    device: { emoji: '🩺', color: '#dbeafe', label: t('cgDevices') },
    diet: { emoji: '🥗', color: '#dcfce7', label: t('cgDiet') },
    activity: { emoji: '🏃', color: '#ffedd5', label: t('cgActivity') },
  };

  useEffect(() => {
    axios.get('/api/care-guides').then(r => setGuides(r.data.guides || [])).finally(() => setLoading(false));
  }, []);

  const handleAdd = async () => {
    const payload = {
      ...form,
      steps: form.steps.split('\n').map(s => s.trim()).filter(Boolean),
    };
    const r = await axios.post('/api/care-guides', payload);
    setGuides(prev => [...prev, r.data]);
    setShowAdd(false);
    setForm({ title: '', guide_type: 'procedure', steps: '', safety: '', source: '' });
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    await axios.delete(`/api/care-guides/${id}`);
    setGuides(prev => prev.filter(g => g.id !== id));
  };

  const filtered = tab === 'all' ? guides : guides.filter(g => g.guide_type === tab);

  return (
    <div>
      <div className="page-header">
        <h1>{t('cgTitle')}</h1>
        <p>{t('cgSubtitle')}</p>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 10 }}>
        <div className="tabs" style={{ margin: 0 }}>
          {[{ key: 'all', label: t('cgAll') }, { key: 'procedure', label: t('cgProcedures') }, { key: 'device', label: t('cgDevices') }, { key: 'diet', label: t('cgDiet') }, { key: 'activity', label: t('cgActivity') }].map(tb => (
            <button key={tb.key} className={`tab ${tab === tb.key ? 'active' : ''}`} onClick={() => setTab(tb.key)}>{tb.label}</button>
          ))}
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => setShowAdd(true)}><Plus size={14} /> {t('cgAdd')}</button>
      </div>

      {loading ? <div className="loading-screen"><div className="spinner" /></div> :
        filtered.length === 0 ? (
          <div className="empty-state card">
            <BookOpen size={48} />
            <h3>{t('cgEmptyTitle')}</h3>
            <p>{t('cgEmptyDesc')}</p>
          </div>
        ) : (
          <div className="flex-col">
            {filtered.map(guide => {
              const meta = TYPE_META[guide.guide_type] || TYPE_META.procedure;
              const isOpen = expanded[guide.id];
              const steps = Array.isArray(guide.steps) ? guide.steps : [];
              const fullText = `${guide.title}. ${steps.join('. ')}${guide.safety ? `. ${t('cgSafety')} ${guide.safety}` : ''}`;
              return (
                <div key={guide.id} className="card">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer' }} onClick={() => setExpanded(p => ({ ...p, [guide.id]: !isOpen }))}>
                    <div style={{ width: 48, height: 48, background: meta.color, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, flexShrink: 0 }}>{meta.emoji}</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: 16 }}>{guide.title}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        {meta.label} · {steps.length} {t('cgSteps')}
                        {guide.source && ` · ${guide.source}`}
                      </div>
                    </div>
                    <button className="btn btn-secondary btn-sm btn-icon" onClick={e => { e.stopPropagation(); speak(fullText); }} title="Read aloud"><Volume2 size={16} /></button>
                    <button className="btn btn-danger btn-sm btn-icon" onClick={e => handleDelete(e, guide.id)} title={t('delete')}><Trash2 size={14} /></button>
                    {isOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                  </div>

                  {isOpen && (
                    <div style={{ marginTop: 16 }}>
                      <div style={{ marginBottom: 12 }}>
                        {steps.map((step, i) => (
                          <div key={i} style={{ display: 'flex', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                            <div style={{ width: 26, height: 26, background: meta.color, borderRadius: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, flexShrink: 0 }}>{i + 1}</div>
                            <div style={{ fontSize: 14, paddingTop: 2 }}>{step}</div>
                          </div>
                        ))}
                      </div>
                      {guide.safety && (
                        <div className="alert alert-warning">
                          <span>⚠️</span>
                          <span><strong>{t('cgSafety')}</strong> {guide.safety}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

      {showAdd && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title">{t('cgAdd')}</div>
              <button className="btn btn-secondary btn-sm btn-icon" onClick={() => setShowAdd(false)}><X size={16} /></button>
            </div>
            <div className="flex-col">
              <div className="form-group">
                <label className="form-label">Title *</label>
                <input className="form-control" value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Category</label>
                <select className="form-control" value={form.guide_type} onChange={e => setForm(p => ({ ...p, guide_type: e.target.value }))}>
                  <option value="procedure">{t('cgProcedures')}</option>
                  <option value="device">{t('cgDevices')}</option>
                  <option value="diet">{t('cgDiet')}</option>
                  <option value="activity">{t('cgActivity')}</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Steps (one per line) *</label>
                <textarea className="form-control" rows={5} value={form.steps} onChange={e => setForm(p => ({ ...p, steps: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Safety Warning</label>
                <input className="form-control" value={form.safety} onChange={e => setForm(p => ({ ...p, safety: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Source Document</label>
                <input className="form-control" value={form.source} onChange={e => setForm(p => ({ ...p, source: e.target.value }))} />
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button className="btn btn-primary" onClick={handleAdd} disabled={!form.title || !form.steps}>{t('save')}</button>
                <button className="btn btn-secondary" onClick={() => setShowAdd(false)}>{t('cancel')}</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
