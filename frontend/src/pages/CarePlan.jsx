import { useState, useEffect } from 'react';
import axios from 'axios';
import { ClipboardList, ChevronDown, ChevronUp, Volume2, AlertTriangle } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function CarePlan() {
  const { t, speak } = useApp();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState({});
  const [activeTab, setActiveTab] = useState('all');

  const CATEGORIES = [
    { key: 'medication', label: t('cpCatMedication'), emoji: '💊', color: '#ede9fe' },
    { key: 'wound-care', label: t('cpCatWound'), emoji: '🩹', color: '#fce7f3' },
    { key: 'topical', label: t('cpCatTopical'), emoji: '🧴', color: '#fef9c3' },
    { key: 'diet', label: t('cpCatDiet'), emoji: '🥗', color: '#dcfce7' },
    { key: 'monitoring', label: t('cpCatMonitoring'), emoji: '📊', color: '#dbeafe' },
    { key: 'restrictions', label: t('cpCatRestrictions'), emoji: '⛔', color: '#fee2e2' },
    { key: 'rehabilitation', label: t('cpCatRehab'), emoji: '🏃', color: '#ffedd5' },
    { key: 'follow-up', label: t('cpCatFollowUp'), emoji: '📅', color: '#ecfdf5' },
    { key: 'investigations', label: t('cpCatInvestigations'), emoji: '🔬', color: '#e0f2fe' },
    { key: 'warning-signs', label: t('cpCatWarning'), emoji: '⚠️', color: '#fff7ed' },
  ];

  useEffect(() => {
    axios.get('/api/care-plan').then(r => setItems(r.data.items || [])).finally(() => setLoading(false));
  }, []);

  const grouped = items.reduce((acc, item) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category].push(item);
    return acc;
  }, {});

  const categories = activeTab === 'all' ? CATEGORIES : CATEGORIES.filter(c => c.key === activeTab);

  return (
    <div>
      <div className="page-header">
        <h1>{t('cpTitle')}</h1>
        <p>{t('cpSubtitle')}</p>
      </div>

      <div className="alert alert-info" style={{ marginBottom: 20 }}>
        <AlertTriangle size={18} />
        <span>{t('cpNotice')}</span>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 20 }}>
        <button className={`btn ${activeTab === 'all' ? 'btn-primary' : 'btn-secondary'} btn-sm`} onClick={() => setActiveTab('all')}>{t('all')}</button>
        {CATEGORIES.map(cat => (
          <button key={cat.key} className={`btn ${activeTab === cat.key ? 'btn-primary' : 'btn-secondary'} btn-sm`} onClick={() => setActiveTab(cat.key)}>
            {cat.emoji} {cat.label}
            {grouped[cat.key]?.length > 0 && <span style={{ marginLeft: 4, background: 'rgba(0,0,0,0.15)', borderRadius: 10, padding: '0 6px', fontSize: 11 }}>{grouped[cat.key].length}</span>}
          </button>
        ))}
      </div>

      {loading ? <div className="loading-screen"><div className="spinner" /></div> :
        items.length === 0 ? (
          <div className="empty-state card">
            <ClipboardList size={48} />
            <h3>{t('cpEmptyTitle')}</h3>
            <p>{t('cpEmptyDesc')}</p>
          </div>
        ) : (
          categories.map(cat => {
            const catItems = grouped[cat.key] || [];
            if (catItems.length === 0) return null;
            const isExpanded = expanded[cat.key] !== false;
            return (
              <div key={cat.key} className="card" style={{ marginBottom: 16 }}>
                <div className="card-header" style={{ cursor: 'pointer' }} onClick={() => setExpanded(p => ({ ...p, [cat.key]: !isExpanded }))}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 36, height: 36, background: cat.color, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>{cat.emoji}</div>
                    <div>
                      <div className="card-title">{cat.label}</div>
                      <div className="card-subtitle">{catItems.length}</div>
                    </div>
                  </div>
                  {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                </div>

                {isExpanded && catItems.map(item => (
                  <div key={item.id} style={{ border: '1px solid var(--border)', borderRadius: 8, padding: 14, marginTop: 10 }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                          <span className={`badge ${item.confirmed_status === 'confirmed' ? 'badge-green' : 'badge-yellow'}`}>
                            {item.confirmed_status === 'confirmed' ? t('cpConfirmed') : t('cpExtracted')}
                          </span>
                          {item.source_document && <span className="badge badge-gray">📄 {item.source_document}</span>}
                        </div>
                        <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 6 }}>{item.instruction}</div>
                        {item.patient_friendly && (
                          <div style={{ background: 'var(--bg)', padding: 10, borderRadius: 6, fontSize: 13, borderLeft: '3px solid var(--primary)' }}>
                            💬 <strong>{t('cpPlainWords')}</strong> {item.patient_friendly}
                          </div>
                        )}
                      </div>
                      <button className="btn btn-secondary btn-sm btn-icon" onClick={() => speak(item.patient_friendly || item.instruction)} title="Read aloud">
                        <Volume2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            );
          })
        )}
    </div>
  );
}
