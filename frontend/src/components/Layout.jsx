import { useState, useEffect } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { LANGUAGE_OPTIONS } from '../i18n';
import {
  LayoutDashboard, ClipboardList, Pill, Activity,
  BookOpen, FolderOpen, Calendar, Mic, Bell,
  Settings, FileText, GitCompare, Globe, Menu, X
} from 'lucide-react';

export default function Layout() {
  const { preferences, updatePreference, lang, t, unreadCount } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const PRIMARY_NAV = [
    { label: t('navDashboard'), path: '/dashboard', icon: LayoutDashboard },
    { label: t('navCarePlan'), path: '/care-plan', icon: ClipboardList },
    { label: t('navMedicines'), path: '/medicines', icon: Pill },
    { label: t('navMonitoring'), path: '/monitoring', icon: Activity },
    { label: t('navCareGuides'), path: '/care-guides', icon: BookOpen },
    { label: t('navRecords'), path: '/records', icon: FolderOpen },
    { label: t('navFollowUp'), path: '/follow-up', icon: Calendar },
    { label: t('navVoice'), path: '/voice', icon: Mic },
  ];

  const SECONDARY_NAV = [
    { label: t('navDocuments'), path: '/documents', icon: FileText },
    { label: t('navCompare'), path: '/compare', icon: GitCompare },
    { label: t('navNotifications'), path: '/notifications', icon: Bell, badge: true },
    { label: t('navSettings'), path: '/settings', icon: Settings },
  ];

  const locale = lang === 'hi' ? 'hi-IN' : lang === 'te' ? 'te-IN' : 'en-IN';
  const today = new Date().toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const name = preferences.patient_name || t('patient');

  return (
    <div
      className="app-layout"
      data-high-contrast={preferences.high_contrast === 'true'}
      data-text-size={preferences.text_size || 'medium'}
    >
      {/* ── Mobile overlay ────────────────────────────── */}
      <div
        className={`sidebar-overlay ${mobileMenuOpen ? 'open' : ''}`}
        onClick={() => setMobileMenuOpen(false)}
      />

      {/* ── Sidebar ───────────────────────────────────── */}
      <aside className={`sidebar ${mobileMenuOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar-logo">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 28 }}>🏥</span>
            <div>
              <h1>SwarCare</h1>
              <p>{t('appTagline')}</p>
            </div>
            <button
              type="button"
              className="sidebar-close-btn"
              aria-label="Close menu"
              onClick={() => setMobileMenuOpen(false)}
            >
              <X size={20} />
            </button>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section-title">{t('navMain')}</div>
          {PRIMARY_NAV.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <item.icon size={18} />
              <span>{item.label}</span>
            </NavLink>
          ))}

          <div className="nav-section-title" style={{ marginTop: 8 }}>{t('navTools')}</div>
          {SECONDARY_NAV.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <item.icon size={18} />
              <span>{item.label}</span>
              {item.badge && unreadCount > 0 && (
                <span className="badge" style={{ marginLeft: 'auto', background: '#e02424', color: '#fff', borderRadius: 10, padding: '1px 7px', fontSize: 11 }}>{unreadCount}</span>
              )}
            </NavLink>
          ))}
        </nav>

        <div style={{ padding: '16px 20px', borderTop: '1px solid rgba(255,255,255,0.08)', fontSize: 11, color: 'rgba(255,255,255,0.3)', lineHeight: 1.5 }}>
          {t('appFooter')}<br />
          v1.0 · 26 Modules
        </div>
      </aside>

      {/* ── Main area ─────────────────────────────────── */}
      <div className="main-area">
        <header className="topbar">
          <button
            type="button"
            className="hamburger-btn"
            aria-label="Open menu"
            onClick={() => setMobileMenuOpen(true)}
          >
            <Menu size={20} />
          </button>
          <div className="topbar-left">
            <h2>{t('welcome')}, {name} 👋</h2>
            <p>{today}</p>
          </div>
          <div className="topbar-right">
            <div className="topbar-btn" style={{ padding: '4px 8px' }}>
              <Globe size={15} />
              <select
                aria-label="Language"
                value={lang}
                onChange={(e) => updatePreference('language', e.target.value)}
                style={{
                  border: 'none',
                  background: 'transparent',
                  color: 'inherit',
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: 'pointer',
                  outline: 'none',
                }}
              >
                {LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code} style={{ color: '#1e293b', background: '#fff' }}>
                    {opt.native}
                  </option>
                ))}
              </select>
            </div>
            <NavLink to="/notifications" className="topbar-btn" style={{ position: 'relative' }}>
              <Bell size={16} />
              {unreadCount > 0 && <span style={{ position: 'absolute', top: -4, right: -4, width: 8, height: 8, background: '#e02424', borderRadius: '50%', border: '2px solid var(--surface)' }} />}
            </NavLink>
            <NavLink to="/voice" className="topbar-btn">
              <Mic size={16} />
              <span className="topbar-label">{t('topbarVoice')}</span>
            </NavLink>
            <NavLink to="/settings" className="topbar-btn">
              <Settings size={16} />
            </NavLink>
          </div>
        </header>

        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
