import { useState, useEffect } from 'react';
import axios from 'axios';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { Activity, AlertTriangle, Plus, TrendingUp } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Monitoring() {
  const { t, lang } = useApp();
  const [records, setRecords] = useState([]);
  const [thresholds, setThresholds] = useState([]);
  const [tab, setTab] = useState('blood_pressure');
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ measurement_type: 'blood_pressure', value_primary: '', value_secondary: '', notes: '' });

  useEffect(() => {
    axios.get('/api/monitoring?days=30').then(r => {
      setRecords(r.data.records || []);
      setThresholds(r.data.thresholds || []);
    });
  }, []);

  const locale = lang === 'hi' ? 'hi-IN' : lang === 'te' ? 'te-IN' : 'en-IN';
  const filtered = records.filter(r => r.measurement_type === tab);
  const threshold = thresholds.find(th => th.measurement_type === tab);

  const chartData = filtered.slice(-14).map(r => ({
    date: new Date(r.recorded_at).toLocaleDateString(locale, { month: 'short', day: 'numeric' }),
    primary: r.value_primary,
    secondary: r.value_secondary,
    concerning: r.is_concerning,
  }));

  const handleAdd = async () => {
    try {
      const unit = tab === 'blood_pressure' ? 'mmHg' : 'mg/dL';
      const r = await axios.post('/api/monitoring', {
        ...form,
        measurement_type: tab,
        unit,
        value_primary: parseFloat(form.value_primary),
        value_secondary: form.value_secondary ? parseFloat(form.value_secondary) : null,
      });
      setRecords(prev => [...prev, r.data]);
      setShowAdd(false);
      setForm({ measurement_type: tab, value_primary: '', value_secondary: '', notes: '' });
      if (r.data.is_concerning) alert('⚠️ This reading is outside your clinician-defined thresholds. Please contact your healthcare provider.');
    } catch (e) { alert('Error: ' + e.message); }
  };

  const latestBP = records.filter(r => r.measurement_type === 'blood_pressure').slice(-1)[0];
  const latestGlu = records.filter(r => r.measurement_type === 'blood_glucose').slice(-1)[0];

  return (
    <div>
      <div className="page-header">
        <h1>{t('monTitle')}</h1>
        <p>{t('monSubtitle')}</p>
      </div>

      <div className="alert alert-warning" style={{ marginBottom: 20 }}>
        <AlertTriangle size={18} />
        <span>{t('monNotice')}</span>
      </div>

      <div className="grid-2" style={{ marginBottom: 20 }}>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#dbeafe' }}><Activity size={22} color="#1e3a8a" /></div>
          <div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{t('monLatestBP')}</div>
            {latestBP ? <div className="stat-value" style={{ fontSize: 22 }}>{latestBP.value_primary}/{latestBP.value_secondary} mmHg</div> : <div style={{ color: 'var(--text-muted)' }}>{t('monNoData')}</div>}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#dcfce7' }}><TrendingUp size={22} color="#166534" /></div>
          <div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{t('monLatestGlu')}</div>
            {latestGlu ? <div className="stat-value" style={{ fontSize: 22 }}>{latestGlu.value_primary} mg/dL</div> : <div style={{ color: 'var(--text-muted)' }}>{t('monNoData')}</div>}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="tabs" style={{ margin: 0 }}>
            {[{ key:'blood_pressure',label:t('monBP') },{ key:'blood_glucose',label:t('monGlu') }].map(tb => (
              <button key={tb.key} className={`tab ${tab === tb.key ? 'active' : ''}`} onClick={() => setTab(tb.key)}>{tb.label}</button>
            ))}
          </div>
          <button className="btn btn-primary btn-sm" onClick={() => setShowAdd(true)}><Plus size={14} /> {t('monRecord')}</button>
        </div>

        {chartData.length > 0 ? (
          <div style={{ height: 220, marginBottom: 20 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                {threshold && <ReferenceLine y={threshold.max_value} stroke="#e02424" strokeDasharray="4" label={{ value: 'Max', fontSize: 10, fill: '#e02424' }} />}
                {threshold && <ReferenceLine y={threshold.min_value} stroke="#d97706" strokeDasharray="4" label={{ value: 'Min', fontSize: 10, fill: '#d97706' }} />}
                <Line type="monotone" dataKey="primary" stroke="#1a56db" strokeWidth={2} dot={{ r: 3 }} name={tab === 'blood_pressure' ? 'Systolic' : 'Glucose'} />
                {tab === 'blood_pressure' && <Line type="monotone" dataKey="secondary" stroke="#0e9f6e" strokeWidth={2} dot={{ r: 3 }} name="Diastolic" />}
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : <div className="empty-state"><Activity size={40} /><p>{t('monEmpty')}</p></div>}

        <div className="table-responsive">
          <table className="records-table">
            <thead><tr><th>{t('monDateTime')}</th><th>{t('monReading')}</th><th>{t('monNotes')}</th><th>{t('monStatus')}</th></tr></thead>
            <tbody>
              {filtered.slice().reverse().slice(0, 10).map(r => (
                <tr key={r.id}>
                  <td>{new Date(r.recorded_at).toLocaleString(locale)}</td>
                  <td><strong>{r.value_primary}{r.value_secondary ? `/${r.value_secondary}` : ''}</strong> {r.unit}</td>
                  <td style={{ color: 'var(--text-muted)' }}>{r.notes || '—'}</td>
                  <td>{r.is_concerning ? <span className="badge badge-red">{t('concerning')}</span> : <span className="badge badge-green">{t('normal')}</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showAdd && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title">{t('monModalTitle')}</div>
              <button className="btn btn-secondary btn-sm btn-icon" onClick={() => setShowAdd(false)}>✕</button>
            </div>
            <div className="flex-col">
              <div className="form-group">
                <label className="form-label">{tab === 'blood_pressure' ? 'Systolic (mmHg)' : 'Glucose (mg/dL)'}</label>
                <input className="form-control" type="number" placeholder="e.g. 120" value={form.value_primary} onChange={e => setForm(p => ({ ...p, value_primary: e.target.value }))} />
              </div>
              {tab === 'blood_pressure' && (
                <div className="form-group">
                  <label className="form-label">Diastolic (mmHg)</label>
                  <input className="form-control" type="number" placeholder="e.g. 80" value={form.value_secondary} onChange={e => setForm(p => ({ ...p, value_secondary: e.target.value }))} />
                </div>
              )}
              <div className="form-group">
                <label className="form-label">{t('monNotes')}</label>
                <input className="form-control" value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} />
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button className="btn btn-primary" onClick={handleAdd} disabled={!form.value_primary}>{t('monSaveReading')}</button>
                <button className="btn btn-secondary" onClick={() => setShowAdd(false)}>{t('cancel')}</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
