import { useState, useEffect } from 'react';
import { Globe, Type, Bell, Mic, Database } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LANGUAGE_OPTIONS } from '../i18n';

const TEXT_SIZES = [
  { value: 'small', label: 'Small' },
  { value: 'medium', label: 'Medium' },
  { value: 'large', label: 'Large' },
  { value: 'x-large', label: 'Extra Large' },
];

export default function Settings() {
  const { preferences, updatePreference, t } = useApp();
  const [name, setName] = useState(preferences.patient_name || '');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setName(preferences.patient_name || '');
  }, [preferences.patient_name]);

  const handleToggle = async (key, currentValue) => {
    const newVal = currentValue === 'true' ? 'false' : 'true';
    await updatePreference(key, newVal);
  };

  const handleSaveName = async () => {
    await updatePreference('patient_name', name);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const isOn = (key) => preferences[key] === 'true';

  return (
    <div>
      <div className="page-header">
        <h1>{t('setTitle')}</h1>
        <p>{t('setSubtitle')}</p>
      </div>

      {/* Profile */}
      <div className="card settings-section" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 20 }}>
          <div style={{ width: 60, height: 60, background: '#dbeafe', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28 }}>👤</div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 18 }}>{preferences.patient_name || t('patient')}</div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{t('setGuestMode')}</div>
          </div>
        </div>
        <div className="form-group" style={{ maxWidth: 360 }}>
          <label className="form-label">{t('setDisplayName')}</label>
          <div style={{ display: 'flex', gap: 8 }}>
            <input className="form-control" value={name} onChange={e => setName(e.target.value)} placeholder={t('setNamePlaceholder')} />
            <button className="btn btn-primary btn-sm" onClick={handleSaveName}>{saved ? t('saved') : t('save')}</button>
          </div>
        </div>
      </div>

      {/* Language */}
      <div className="card settings-section" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
          <Globe size={18} />
          <h3 style={{ margin: 0, border: 'none', padding: 0 }}>{t('setLanguage')}</h3>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {LANGUAGE_OPTIONS.map(lang => (
            <button
              key={lang.code}
              className={`btn ${preferences.language === lang.code ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => updatePreference('language', lang.code)}
              style={{ minWidth: 120, flexDirection: 'column', gap: 2 }}
            >
              <div style={{ fontWeight: 700 }}>{lang.native}</div>
              <div style={{ fontSize: 11, opacity: 0.8 }}>{lang.label}</div>
            </button>
          ))}
        </div>
        <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 10 }}>{t('setLanguageNote')}</p>
      </div>

      {/* Display */}
      <div className="card settings-section" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
          <Type size={18} />
          <h3 style={{ margin: 0, border: 'none', padding: 0 }}>{t('setDisplay')}</h3>
        </div>

        <div className="settings-row">
          <div className="settings-row-info">
            <h4>{t('setTextSize')}</h4>
            <p>{t('setTextSizeDesc')}</p>
          </div>
          <select className="form-control" style={{ width: 180 }} value={preferences.text_size || 'medium'} onChange={e => updatePreference('text_size', e.target.value)}>
            {TEXT_SIZES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>

        <div className="settings-row">
          <div className="settings-row-info">
            <h4>{t('setHighContrast')}</h4>
            <p>{t('setHighContrastDesc')}</p>
          </div>
          <label className="toggle">
            <input type="checkbox" checked={isOn('high_contrast')} onChange={() => handleToggle('high_contrast', preferences.high_contrast)} />
            <span className="toggle-slider" />
          </label>
        </div>
      </div>

      {/* Notifications */}
      <div className="card settings-section" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
          <Bell size={18} />
          <h3 style={{ margin: 0, border: 'none', padding: 0 }}>{t('setNotifications')}</h3>
        </div>

        <div className="settings-row">
          <div className="settings-row-info">
            <h4>{t('setEnableNotif')}</h4>
            <p>{t('setEnableNotifDesc')}</p>
          </div>
          <label className="toggle">
            <input type="checkbox" checked={isOn('notifications_enabled')} onChange={() => handleToggle('notifications_enabled', preferences.notifications_enabled)} />
            <span className="toggle-slider" />
          </label>
        </div>

        <div className="alert alert-info" style={{ marginTop: 10 }}>
          <Bell size={16} />
          <span style={{ fontSize: 13 }}>{t('setNotifNote')}</span>
        </div>
      </div>

      {/* Voice */}
      <div className="card settings-section" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
          <Mic size={18} />
          <h3 style={{ margin: 0, border: 'none', padding: 0 }}>{t('setVoice')}</h3>
        </div>

        <div className="settings-row">
          <div className="settings-row-info">
            <h4>{t('setEnableVoice')}</h4>
            <p>{t('setEnableVoiceDesc')}</p>
          </div>
          <label className="toggle">
            <input type="checkbox" checked={isOn('voice_enabled')} onChange={() => handleToggle('voice_enabled', preferences.voice_enabled)} />
            <span className="toggle-slider" />
          </label>
        </div>

        <div className="settings-row">
          <div className="settings-row-info">
            <h4>{t('setVoiceLang')}</h4>
            <p>{t('setVoiceLangDesc')}</p>
          </div>
          <select className="form-control" style={{ width: 180 }} value={preferences.language || 'en'} onChange={e => updatePreference('language', e.target.value)}>
            {LANGUAGE_OPTIONS.map(l => <option key={l.code} value={l.code}>{l.native} ({l.label})</option>)}
          </select>
        </div>
      </div>

      {/* Data management */}
      <div className="card settings-section" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
          <Database size={18} />
          <h3 style={{ margin: 0, border: 'none', padding: 0 }}>{t('setDataMgmt')}</h3>
        </div>

        <div className="settings-row">
          <div className="settings-row-info">
            <h4>{t('setStorage')}</h4>
            <p>{t('setStorageDesc')}</p>
          </div>
          <span className="badge badge-green">{t('setLocalBadge')}</span>
        </div>

        <div className="settings-row">
          <div className="settings-row-info">
            <h4>{t('setPrivacy')}</h4>
            <p>{t('setPrivacyDesc')}</p>
          </div>
          <span className="badge badge-green">{t('setPrivateBadge')}</span>
        </div>
      </div>

      {/* About */}
      <div className="card">
        <div style={{ textAlign: 'center', padding: '8px 0' }}>
          <div style={{ fontSize: 32, marginBottom: 8 }}>🏥</div>
          <div style={{ fontWeight: 700, fontSize: 18 }}>SwarCare</div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{t('appTagline')}</div>
          <div style={{ marginTop: 16, fontSize: 12, color: 'var(--text-muted)', maxWidth: 420, margin: '16px auto 0', lineHeight: 1.6 }}>
            {t('setAboutDesc')}
          </div>
        </div>
      </div>
    </div>
  );
}
