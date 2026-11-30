import { useState } from 'react';
import { GitCompare, AlertTriangle } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function PrescriptionCompare() {
  const { t } = useApp();
  const [text1, setText1] = useState('');
  const [text2, setText2] = useState('');
  const [date1, setDate1] = useState('');
  const [date2, setDate2] = useState('');
  const [diffs, setDiffs] = useState(null);

  const compare = () => {
    const lines1 = text1.split('\n').map(l => l.trim()).filter(Boolean);
    const lines2 = text2.split('\n').map(l => l.trim()).filter(Boolean);
    const added = lines2.filter(l => !lines1.some(l1 => l1.toLowerCase() === l.toLowerCase()));
    const removed = lines1.filter(l => !lines2.some(l2 => l2.toLowerCase() === l.toLowerCase()));
    const common = lines1.filter(l => lines2.some(l2 => l2.toLowerCase() === l.toLowerCase()));
    setDiffs({ added, removed, common });
  };

  return (
    <div>
      <div className="page-header">
        <h1>{t('cmpTitle')}</h1>
        <p>{t('cmpSubtitle')}</p>
      </div>

      <div className="alert alert-warning" style={{ marginBottom: 20 }}>
        <AlertTriangle size={18} />
        <span>{t('cmpNotice')}</span>
      </div>

      <div className="compare-panels" style={{ marginBottom: 20 }}>
        <div className="card">
          <div className="card-title" style={{ marginBottom: 12 }}>{t('cmpOlder')}</div>
          <div className="form-group" style={{ marginBottom: 10 }}>
            <label className="form-label">{t('cmpDate')}</label>
            <input type="date" className="form-control" value={date1} onChange={e => setDate1(e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">{t('cmpPaste')}</label>
            <textarea className="form-control" rows={10} value={text1} onChange={e => setText1(e.target.value)} />
          </div>
        </div>
        <div className="card">
          <div className="card-title" style={{ marginBottom: 12 }}>{t('cmpNewer')}</div>
          <div className="form-group" style={{ marginBottom: 10 }}>
            <label className="form-label">{t('cmpDate')}</label>
            <input type="date" className="form-control" value={date2} onChange={e => setDate2(e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">{t('cmpPaste')}</label>
            <textarea className="form-control" rows={10} value={text2} onChange={e => setText2(e.target.value)} />
          </div>
        </div>
      </div>

      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <button className="btn btn-primary" onClick={compare} disabled={!text1 || !text2}>
          <GitCompare size={16} /> {t('cmpBtn')}
        </button>
      </div>

      {diffs && (
        <div className="flex-col">
          {diffs.added.length > 0 && (
            <div className="card">
              <div className="card-title" style={{ color: 'var(--secondary)', marginBottom: 12 }}>{t('cmpAdded')}</div>
              {diffs.added.map((line, i) => (
                <div key={i} style={{ padding: '8px 12px', background: '#dcfce7', borderRadius: 6, marginBottom: 6, fontSize: 14, borderLeft: '3px solid var(--secondary)' }}>{line}</div>
              ))}
            </div>
          )}
          {diffs.removed.length > 0 && (
            <div className="card">
              <div className="card-title" style={{ color: 'var(--danger)', marginBottom: 12 }}>{t('cmpRemoved')}</div>
              {diffs.removed.map((line, i) => (
                <div key={i} style={{ padding: '8px 12px', background: 'var(--danger-light)', borderRadius: 6, marginBottom: 6, fontSize: 14, borderLeft: '3px solid var(--danger)', textDecoration: 'line-through' }}>{line}</div>
              ))}
            </div>
          )}
          {diffs.common.length > 0 && (
            <div className="card">
              <div className="card-title" style={{ color: 'var(--text-muted)', marginBottom: 12 }}>{t('cmpCommon')}</div>
              {diffs.common.map((line, i) => (
                <div key={i} style={{ padding: '8px 12px', background: 'var(--bg)', borderRadius: 6, marginBottom: 6, fontSize: 14 }}>{line}</div>
              ))}
            </div>
          )}
          {diffs.added.length === 0 && diffs.removed.length === 0 && (
            <div className="alert alert-success"><span>{t('cmpIdentical')}</span></div>
          )}
        </div>
      )}
    </div>
  );
}
