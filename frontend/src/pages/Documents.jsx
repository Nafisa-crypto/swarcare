import { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { Upload, FileText, Image, Eye, Trash2, AlertTriangle, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Documents() {
  const { t } = useApp();
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [preview, setPreview] = useState(null);
  const [extractedText, setExtractedText] = useState('');
  const [category, setCategory] = useState('discharge_summary');
  const [filterCat, setFilterCat] = useState('');
  const fileRef = useRef();

  const CATEGORIES = [
    { value: 'discharge_summary', label: t('catDischarge') },
    { value: 'prescription', label: t('catPrescription') },
    { value: 'lab_report', label: t('catLab') },
    { value: 'imaging', label: t('catImaging') },
    { value: 'referral', label: t('catReferral') },
    { value: 'other', label: t('catOther') },
  ];

  useEffect(() => {
    fetchDocs();
  }, [filterCat]);

  const fetchDocs = () => {
    setLoading(true);
    const params = filterCat ? `?category=${filterCat}` : '';
    axios.get(`/api/documents${params}`).then(r => setDocuments(r.data.documents || [])).finally(() => setLoading(false));
  };

  const handleFile = async (file) => {
    if (!file) return;
    setUploading(true);
    const form = new FormData();
    form.append('file', file);
    form.append('category', category);
    form.append('extracted_text', extractedText);
    try {
      await axios.post('/api/documents/upload', form);
      fetchDocs();
      setExtractedText('');
    } catch (e) {
      alert('Upload failed: ' + (e.response?.data?.error || e.message));
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Remove this document?')) return;
    await axios.delete(`/api/documents/${id}`);
    setDocuments(prev => prev.filter(d => d.id !== id));
  };

  const catColor = { discharge_summary:'#ede9fe', prescription:'#dcfce7', lab_report:'#dbeafe', imaging:'#fef9c3', referral:'#fce7f3', other:'#f1f5f9' };

  return (
    <div>
      <div className="page-header">
        <h1>{t('docsTitle')}</h1>
        <p>{t('docsSubtitle')}</p>
      </div>

      <div className="alert alert-info" style={{ marginBottom: 20 }}>
        <AlertTriangle size={18} />
        <span>{t('docsNotice')}</span>
      </div>

      <div className="grid-2" style={{ marginBottom: 24 }}>
        <div className="card">
          <div className="card-header"><div className="card-title">{t('uploadDocument')}</div></div>
          <div className="form-group" style={{ marginBottom: 12 }}>
            <label className="form-label">{t('docCategory')}</label>
            <select className="form-control" value={category} onChange={e => setCategory(e.target.value)}>
              {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
          </div>
          <div
            className={`upload-zone ${dragOver ? 'drag-over' : ''}`}
            onClick={() => fileRef.current?.click()}
            onDragOver={e => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={e => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files[0]); }}
          >
            <Upload size={40} style={{ display: 'block', margin: '0 auto 12px', color: 'var(--text-muted)' }} />
            <p><strong>{t('clickToUpload')}</strong> {t('orDragDrop')}</p>
            <p style={{ marginTop: 6, fontSize: 12 }}>{t('fileLimits')}</p>
          </div>
          <input ref={fileRef} type="file" accept=".jpg,.jpeg,.png,.pdf" style={{ display: 'none' }} onChange={e => handleFile(e.target.files[0])} />
          <div className="form-group" style={{ marginTop: 12 }}>
            <label className="form-label">{t('extractedTextLabel')}</label>
            <textarea className="form-control" rows={4} placeholder={t('extractedTextPlaceholder')} value={extractedText} onChange={e => setExtractedText(e.target.value)} />
            <span className="form-hint">{t('extractedTextHint')}</span>
          </div>
          {uploading && <div className="loading-screen"><div className="spinner" /><p>{t('uploading')}</p></div>}
        </div>

        <div className="card">
          <div className="card-title" style={{ marginBottom: 12 }}>{t('swarcareRecognizes')}</div>
          {[
            { label: t('catDischarge'), icon: '📄' },
            { label: t('catPrescription'), icon: '💊' },
            { label: t('catLab'), icon: '🧪' },
            { label: t('catImaging'), icon: '🔬' },
            { label: t('catReferral'), icon: '📨' },
            { label: t('catOther'), icon: '📅' },
          ].map(item => (
            <div key={item.label} style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
              <span style={{ fontSize: 20 }}>{item.icon}</span>
              <div style={{ fontWeight: 600, fontSize: 14 }}>{item.label}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">{t('uploadedDocuments')} ({documents.length})</div>
          <select className="form-control" style={{ width: 200 }} value={filterCat} onChange={e => setFilterCat(e.target.value)}>
            <option value="">{t('allCategories')}</option>
            {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
        </div>

        {loading ? <div className="loading-screen"><div className="spinner" /></div> :
          documents.length === 0 ? (
            <div className="empty-state">
              <FileText size={48} />
              <h3>{t('noDocsTitle')}</h3>
              <p>{t('noDocsDesc')}</p>
            </div>
          ) : (
            <div className="flex-col">
              {documents.map(doc => (
                <div key={doc.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 12, border: '1px solid var(--border)', borderRadius: 8 }}>
                  <div style={{ width: 40, height: 40, background: catColor[doc.category] || '#f1f5f9', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {doc.file_type?.includes('image') ? <Image size={20} /> : <FileText size={20} />}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: 14, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{doc.original_name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                      {CATEGORIES.find(c => c.value === doc.category)?.label || doc.category} · {new Date(doc.upload_date).toLocaleDateString()} · {(doc.file_size / 1024).toFixed(0)} KB
                    </div>
                  </div>
                  <span className={`badge ${doc.processing_status === 'uploaded' ? 'badge-blue' : 'badge-green'}`}>{doc.processing_status}</span>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button className="btn btn-secondary btn-sm btn-icon" onClick={() => setPreview(doc)} title="Preview"><Eye size={14} /></button>
                    <button className="btn btn-danger btn-sm btn-icon" onClick={() => handleDelete(doc.id)} title={t('delete')}><Trash2 size={14} /></button>
                  </div>
                </div>
              ))}
            </div>
          )}
      </div>

      {preview && (
        <div className="modal-overlay" onClick={() => setPreview(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">{preview.original_name}</div>
              <button className="btn btn-secondary btn-sm btn-icon" onClick={() => setPreview(null)}><X size={16} /></button>
            </div>
            <div style={{ marginBottom: 12 }}>
              <span className="badge badge-blue">{CATEGORIES.find(c => c.value === preview.category)?.label}</span>
            </div>
            {preview.file_type?.includes('image') && (
              <img src={preview.url} alt={preview.original_name} style={{ width: '100%', borderRadius: 8, marginBottom: 12 }} />
            )}
            {preview.file_type?.includes('pdf') && (
              <div style={{ background: 'var(--bg)', padding: 12, borderRadius: 8, marginBottom: 12 }}>
                <a href={preview.url} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">Open PDF ↗</a>
              </div>
            )}
            {preview.extracted_text && (
              <div>
                <div className="form-label" style={{ marginBottom: 6 }}>Extracted Text</div>
                <div style={{ background: 'var(--bg)', padding: 12, borderRadius: 8, fontSize: 13, maxHeight: 200, overflowY: 'auto', whiteSpace: 'pre-wrap' }}>{preview.extracted_text}</div>
              </div>
            )}
            <div style={{ marginTop: 12, fontSize: 13, color: 'var(--text-muted)' }}>Uploaded: {new Date(preview.upload_date).toLocaleString()}</div>
          </div>
        </div>
      )}
    </div>
  );
}
