import { useState, useEffect } from 'react';
import axios from 'axios';
import { FolderOpen, Search, FileText, Image, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Records() {
  const { t, lang } = useApp();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [cat, setCat] = useState('');
  const [preview, setPreview] = useState(null);

  const CAT_LABELS = {
    discharge_summary: t('catDischarge'),
    prescription: t('catPrescription'),
    lab_report: t('catLab'),
    imaging: t('catImaging'),
    referral: t('catReferral'),
    other: t('catOther'),
  };

  const fetch = () => {
    setLoading(true);
    const p = new URLSearchParams();
    if (search) p.set('search', search);
    if (cat) p.set('category', cat);
    axios.get(`/api/records?${p}`).then(r => setRecords(r.data.records || [])).finally(() => setLoading(false));
  };

  useEffect(() => { fetch(); }, [cat]);

  const handleSearch = (e) => { e.preventDefault(); fetch(); };
  const locale = lang === 'hi' ? 'hi-IN' : lang === 'te' ? 'te-IN' : 'en-IN';

  return (
    <div>
      <div className="page-header">
        <h1>{t('recTitle')}</h1>
        <p>{t('recSubtitle')}</p>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <div style={{ flex: 1, position: 'relative', minWidth: 200 }}>
            <Search size={16} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input className="form-control" placeholder={t('recSearchPlaceholder')} value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: 34 }} />
          </div>
          <select className="form-control" style={{ width: 180 }} value={cat} onChange={e => setCat(e.target.value)}>
            <option value="">{t('allCategories')}</option>
            {Object.entries(CAT_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <button type="submit" className="btn btn-primary">{t('recSearchBtn')}</button>
        </form>
      </div>

      {loading ? <div className="loading-screen"><div className="spinner" /></div> :
        records.length === 0 ? (
          <div className="empty-state card">
            <FolderOpen size={48} />
            <h3>{t('recEmptyTitle')}</h3>
            <p>{t('recEmptyDesc')}</p>
          </div>
        ) : (
          <div className="grid-2">
            {records.map(doc => (
              <div key={doc.id} className="card" style={{ cursor: 'pointer' }} onClick={() => setPreview(doc)}>
                <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                  <div style={{ width: 44, height: 44, background: '#f1f5f9', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    {doc.file_type?.includes('image') ? <Image size={22} /> : <FileText size={22} />}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: 14, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{doc.original_name}</div>
                    <div style={{ marginTop: 6, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <span className="badge badge-blue">{CAT_LABELS[doc.category] || doc.category}</span>
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6 }}>{new Date(doc.upload_date).toLocaleDateString(locale)}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

      {preview && (
        <div className="modal-overlay" onClick={() => setPreview(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">{preview.original_name}</div>
              <button className="btn btn-secondary btn-sm btn-icon" onClick={() => setPreview(null)}><X size={16} /></button>
            </div>
            <span className="badge badge-blue" style={{ marginBottom: 12, display: 'inline-block' }}>{CAT_LABELS[preview.category]}</span>
            {preview.file_type?.includes('image') && <img src={preview.url} alt={preview.original_name} style={{ width: '100%', borderRadius: 8 }} />}
            {preview.file_type?.includes('pdf') && <a href={preview.url} target="_blank" rel="noopener noreferrer" className="btn btn-primary">Open PDF ↗</a>}
            {preview.extracted_text && <div style={{ marginTop: 12, background: 'var(--bg)', padding: 12, borderRadius: 8, fontSize: 13, maxHeight: 200, overflowY: 'auto', whiteSpace: 'pre-wrap' }}>{preview.extracted_text}</div>}
          </div>
        </div>
      )}
    </div>
  );
}
