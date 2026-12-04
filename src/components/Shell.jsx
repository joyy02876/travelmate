import React, { useState } from 'react'
import { NavLink } from 'react-router-dom'
import {
  Compass,
  Gamepad2,
  Code2,
  Globe2,
  Home,
  Hourglass,
  Waves
} from 'lucide-react'
import Logo from './Logo'
import EmblemIcon from './Emblem'
import SignalSheet from './SignalSheet'
import { useStore } from '../state/Store'

const NAV = [
  { to: '/', key: 'nav.home', icon: Home, end: true },
  { to: '/journey', key: 'nav.journey', icon: Compass },
  { to: '/play', key: 'nav.play', icon: Gamepad2 },
  { to: '/capsule', key: 'nav.capsule', icon: Hourglass },
  { to: '/surf', key: 'nav.surf', icon: Waves },
  { to: '/history', key: 'nav.history', icon: Compass }
]

const TABS = [
  { to: '/', key: 'nav.home', icon: Home, end: true },
  { to: '/journey', key: 'nav.journey', icon: Compass },
  { to: '/play', key: 'nav.play', icon: Gamepad2 },
  { to: '/surf', key: 'nav.surf', icon: Waves },
  { to: '/capsule', key: 'nav.capsule', icon: Hourglass }
]

export default function Shell({ children }) {
  const { t, state, setLang, signalMode, step } = useStore()
  const [signalOpen, setSignalOpen] = useState(false)
  const { lang, profile } = state
  const otherLang = lang === 'fr' ? 'en' : 'fr'

  return (
    <>
      <div className={`app ${step === 2 ? 'shake' : ''}`}>
        <header className="topbar">
          <div className="container topbar__inner">
            <Logo />
            <nav className="nav-links" aria-label={t('nav.primary')}>
              {NAV.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
                >
                  {t(item.key)}
                </NavLink>
              ))}
            </nav>
            <div className="topbar__actions">
              <button
                type="button"
                className="btn btn--ghost btn--sm hide-sm"
                onClick={() => setLang(otherLang)}
                title={t('account.language')}
              >
                <Globe2 size={15} />
                {lang.toUpperCase()}
              </button>
              <button
                type="button"
                className={`signal-pill is-${signalMode}`}
                onClick={() => setSignalOpen(true)}
                aria-label={t('signal.sheetTitle')}
              >
                <span className="dot" />
                {t('common.signal')}
                <span className="desktop-only">{t(`signal.statusShort.${signalMode}`)}</span>
              </button>
              <NavLink to="/account" className="avatar" aria-label={t('nav.account')}>
                {profile ? (
                  <EmblemIcon name={profile.emblem} size={17} />
                ) : (
                  t('account.initial') || 'V'
                )}
              </NavLink>
            </div>
          </div>
        </header>

        <main className="main">{children}</main>

        <footer className="site-footer">
          <div className="container site-footer__inner">
            <div className="row" style={{ gap: 10 }}>
              <Logo />
              <span className="footer-word">Beyond the signal</span>
            </div>
            <p>© {new Date().getFullYear()} TRAVELMATE — {t('footer.note')}</p>
            <div className="row" style={{ gap: 8 }}>
              <a
                className="btn btn--ghost btn--sm"
                href="https://github.com/joyy02876/travelmate"
                target="_blank"
                rel="noreferrer"
              >
                <Code2 size={14} />
                {t('footer.source')}
              </a>
              <NavLink className="btn btn--ghost btn--sm hide-sm" to="/account">
                {t('nav.account')}
              </NavLink>
            </div>
          </div>
        </footer>

        <nav className="tabbar" aria-label={t('nav.primary')}>
          <div className="tabbar__grid">
            {TABS.map((item) => {
              const Icon = item.icon
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) => `tab${isActive ? ' active' : ''}`}
                >
                  <Icon size={20} strokeWidth={1.8} />
                  {t(item.key)}
                </NavLink>
              )
            })}
          </div>
        </nav>
      </div>

      <SignalSheet open={signalOpen} onClose={() => setSignalOpen(false)} />
    </>
  )
}
