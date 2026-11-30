import { useState, useEffect } from 'react';
import axios from 'axios';
import { Pill } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Medicines() {
  const { t } = useApp();
  const [meds, setMeds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('active');

  useEffect(() => {
    axios.get('/api/medications').then(r => setMeds(r.data.medications || [])).finally(() => setLoading(false));
  }, []);

  const filtered = meds.filter(m => tab === 'all' || m.status === tab);

  return (
    <div>
      <div className="page-header">
        <h1>{t('medTitle')}</h1>
        <p>{t('medSubtitle')}</p>
      </div>

      <div className="tabs">
        {[{ key:'active',label:t('active') }, { key:'completed',label:t('completed') }, { key:'all',label:t('all') }].map(tb => (
          <button key={tb.key} className={`tab ${tab === tb.key ? 'active' : ''}`} onClick={() => setTab(tb.key)}>{tb.label}</button>
        ))}
      </div>

      {loading ? <div className="loading-screen"><div className="spinner" /></div> : filtered.length === 0 ? (
        <div className="empty-state card">
          <Pill size={48} />
          <h3>{t('medEmptyTitle')}</h3>
          <p>{t('medEmptyDesc')}</p>
        </div>
      ) : (
        <div className="flex-col">
          {filtered.map(med => (
            <div key={med.id} className="card">
              <div className="card-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 40, height: 40, background: '#ede9fe', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Pill size={20} color="#5b21b6" /></div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 16 }}>{med.name}</div>
                    {med.generic_name && <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{med.generic_name}</div>}
                  </div>
                </div>
                <span className={`badge ${med.status === 'active' ? 'badge-green' : 'badge-gray'}`}>{t(med.status) || med.status}</span>
              </div>

              <div className="med-detail">
                {[
                  { label: t('medDosage'), value: med.dosage },
                  { label: t('medFrequency'), value: med.frequency },
                  { label: t('medRoute'), value: med.route },
                  { label: t('medDuration'), value: med.duration },
                  { label: t('medStartDate'), value: med.start_date },
                  { label: t('medPrescribedBy'), value: med.prescribed_by },
                  { label: t('medFor'), value: med.diagnosis },
                ].filter(d => d.value).map(d => (
                  <div key={d.label} className="med-detail-item">
                    <span className="med-detail-label">{d.label}</span>
                    <span className="med-detail-value">{d.value}</span>
                  </div>
                ))}
              </div>

              {med.instructions && (
                <div style={{ marginTop: 12, padding: 10, background: 'var(--bg)', borderRadius: 8, fontSize: 13, borderLeft: '3px solid #5b21b6' }}>
                  📌 {med.instructions}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
