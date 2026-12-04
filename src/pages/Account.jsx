import React, { useEffect, useState } from 'react'
import {
  Check,
  Download,
  HardDrive,
  Info,
  KeyRound,
  LockKeyhole,
  LogOut,
  Moon,
  Pencil,
  ShieldCheck,
  Smartphone,
  Sun,
  Trash2
} from 'lucide-react'
import BoardingPass from '../components/BoardingPass'
import EmblemIcon from '../components/Emblem'
import { Confirm, PageHead, Sheet, Toggle } from '../components/Ui'
import { useStore } from '../state/Store'
import { EMBLEMS, LEVELS } from '../lib/content'
import { isValidPin } from '../lib/auth'
import { LANGS } from '../lib/i18n'

const VERSION = '1.0.0'

function formatBytes(value) {
  if (!value) return '0 KB'
  if (value < 1024 * 1024) return `${Math.round(value / 1024)} KB`
  return `${(value / (1024 * 1024)).toFixed(1)} MB`
}

function downloadJson(filename, data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}

export default function Account() {
  const {
    t,
    state,
    setLang,
    setTheme,
    updateProfile,
    signOut,
    resetAll,
    canInstall,
    install,
    storageEstimate,
    toast
  } = useStore()
  const { profile, lang, theme, cap } = state
  const [editing, setEditing] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)
  const [usage, setUsage] = useState(null)

  useEffect(() => {
    let active = true
    storageEstimate().then((result) => {
      if (active) setUsage(result)
    })
    return () => {
      active = false
    }
  }, [storageEstimate])

  const exportAll = () => {
    downloadJson(`travelmate-backup-${Date.now()}.json`, state)
    toast(t('account.dataExported'))
  }

  const percent = usage?.quota ? Math.min(100, (usage.usage / usage.quota) * 100) : 0

  return (
    <div className="stack-lg">
      <PageHead
        eyebrow={t('nav.account')}
        title={t('account.title')}
        sub={t('account.sub')}
        actions={
          <button type="button" className="btn btn--line btn--sm" onClick={() => setEditing(true)}>
            <Pencil size={14} />
            {t('account.edit')}
          </button>
        }
      />

      <div className="account-grid">
        <div className="stack">
          <section className="card">
            <div className="profile-row">
              <span className="avatar avatar--lg">
                <EmblemIcon name={profile?.emblem} size={30} />
              </span>
              <div>
                <div className="name">{profile?.name || t('common.guest')}</div>
                <div className="port">
                  {profile?.homePort || t('pass.previewPort')} · {t(`level.${profile?.level || 'navigator'}`)}
                </div>
                <div className="row" style={{ marginTop: 6 }}>
                  <span className="badge badge--sea">
                    <ShieldCheck size={12} />
                    {profile?.pin ? t('account.pinOn') : t('account.pinOff')}
                  </span>
                  {profile?.guest && <span className="badge badge--gold">{t('common.guest')}</span>}
                </div>
              </div>
            </div>

            <div style={{ marginTop: 18 }}>
              <BoardingPass profile={profile} journey={state.j} compact gold />
            </div>

            <div className="between" style={{ marginTop: 16 }}>
              <span className="tiny faint">
                {t('account.memberSince')} · {profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString(lang === 'en' ? 'en-GB' : 'fr-FR') : '—'}
              </span>
              <button type="button" className="btn btn--line btn--sm" onClick={() => setEditing(true)}>
                <Pencil size={14} />
                {t('account.updateTitle')}
              </button>
            </div>
          </section>

          {profile?.guest && (
            <section className="card card--quiet">
              <span className="card__label">{t('account.guestTitle')}</span>
              <p className="small muted" style={{ margin: '6px 0 10px' }}>{t('account.guestText')}</p>
              <button type="button" className="btn btn--gold btn--sm" onClick={() => setEditing(true)}>
                {t('account.guestUpgrade')}
              </button>
            </section>
          )}

          <section className="card">
            <span className="card__label">{t('account.data')}</span>
            <div className="setting">
              <div>
                <div className="setting__label">{t('account.storage')}</div>
                <div className="setting__hint">{t('account.storageNote')}</div>
              </div>
              <span className="small muted">
                {usage ? t('account.storageFmt', { used: formatBytes(usage.usage), quota: formatBytes(usage.quota) }) : t('account.storageUnavailable')}
              </span>
            </div>
            <div className="bar bar--gold" style={{ margin: '2px 0 8px' }}>
              <i style={{ width: `${Math.max(percent, 2)}%` }} />
            </div>
            <div className="row" style={{ justifyContent: 'space-between', marginTop: 8 }}>
              <button type="button" className="btn btn--line btn--sm" onClick={exportAll}>
                <Download size={14} />
                {t('account.exportAll')}
              </button>
              <button type="button" className="btn btn--danger btn--sm" onClick={() => setConfirmReset(true)}>
                <Trash2 size={14} />
                {t('account.reset')}
              </button>
            </div>
            <p className="field__hint" style={{ marginTop: 10 }}>{t('account.secureNote')}</p>
          </section>
        </div>

        <div className="stack">
          <section className="card">
            <span className="card__label">{t('account.settings')}</span>

            <div className="setting">
              <div>
                <div className="setting__label">{t('common.language')}</div>
                <div className="setting__hint">Français · English</div>
              </div>
              <div className="seg">
                {LANGS.map((code) => (
                  <button
                    key={code}
                    type="button"
                    className={lang === code ? 'is-on' : ''}
                    onClick={() => setLang(code)}
                  >
                    {code.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            <div className="setting">
              <div>
                <div className="setting__label">{t('common.theme')}</div>
                <div className="setting__hint">{theme === 'day' ? t('common.day') : t('common.night')}</div>
              </div>
              <div className="row" style={{ gap: 8 }}>
                {theme === 'day' ? <Sun size={16} /> : <Moon size={16} />}
                <Toggle
                  checked={theme === 'day'}
                  onChange={(value) => setTheme(value ? 'day' : 'night')}
                  label={t('common.theme')}
                />
              </div>
            </div>

            <div className="setting">
              <div>
                <div className="setting__label">{t('account.security')}</div>
                <div className="setting__hint">{t('account.pinHint')}</div>
              </div>
              <span className="badge badge--sea">
                <KeyRound size={12} />
                {profile?.pin ? t('account.pinOn') : t('account.pinOff')}
              </span>
            </div>

            <div className="setting">
              <div>
                <div className="setting__label">{t('account.install')}</div>
                <div className="setting__hint">{canInstall ? t('checkin.localNote') : t('account.installed')}</div>
              </div>
              {canInstall ? (
                <button type="button" className="btn btn--gold btn--sm" onClick={install}>
                  <Smartphone size={14} />
                  {t('common.install')}
                </button>
              ) : (
                <span className="badge badge--gold">
                  <Check size={12} />
                  PWA
                </span>
              )}
            </div>

            <div className="setting">
              <div>
                <div className="setting__label">{t('account.lock')}</div>
                <div className="setting__hint">{profile?.pin ? t('account.lockHint') : t('account.lockHintNoPin')}</div>
              </div>
              <button
                type="button"
                className="btn btn--line btn--sm"
                onClick={() => signOut({ locked: true })}
                disabled={!profile?.pin}
              >
                <LockKeyhole size={14} />
                {t('account.lockAction')}
              </button>
            </div>

            <div className="setting">
              <div>
                <div className="setting__label">{t('account.signOut')}</div>
                <div className="setting__hint">{t('account.signOutHint')}</div>
              </div>
              <button type="button" className="btn btn--ghost btn--sm" onClick={() => signOut()}>
                <LogOut size={14} />
                {t('account.signOut')}
              </button>
            </div>
          </section>

          <section className="card">
            <div className="row" style={{ gap: 8 }}>
              <Info size={15} className="gold" />
              <span className="card__label">{t('account.about')}</span>
            </div>
            <p className="small muted" style={{ margin: '8px 0 12px' }}>{t('account.aboutText')}</p>
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <span className="badge">
                <HardDrive size={12} />
                {cap.items.length} {t(cap.items.length === 1 ? 'capsule.item' : 'capsule.items')}
              </span>
              <span className="tiny faint">{t('account.version', { v: VERSION })}</span>
            </div>
            <p className="tiny faint" style={{ margin: '10px 0 0' }}>{t('misc.crafted')}</p>
          </section>
        </div>
      </div>

      <EditProfile
        open={editing}
        onClose={() => setEditing(false)}
        profile={profile}
        updateProfile={updateProfile}
        toast={toast}
        t={t}
      />

      <Confirm
        open={confirmReset}
        title={t('account.resetTitle')}
        body={t('account.resetBody')}
        confirmLabel={t('account.resetConfirm')}
        onConfirm={() => {
          setConfirmReset(false)
          resetAll()
        }}
        onCancel={() => setConfirmReset(false)}
      />
    </div>
  )
}

function EditProfile({ open, onClose, profile, updateProfile, toast, t }) {
  const [form, setForm] = useState({
    name: profile?.name || '',
    homePort: profile?.homePort || '',
    level: profile?.level || 'navigator',
    emblem: profile?.emblem || 'wave',
    pin: '',
    removePin: false
  })

  useEffect(() => {
    if (!open) return
    setForm({
      name: profile?.name || '',
      homePort: profile?.homePort || '',
      level: profile?.level || 'navigator',
      emblem: profile?.emblem || 'wave',
      pin: '',
      removePin: false
    })
  }, [open, profile])

  const patch = (key, value) => setForm((prev) => ({ ...prev, [key]: value }))

  const submit = async (event) => {
    event.preventDefault()
    if (!form.name.trim()) {
      toast(t('error.name'))
      return
    }
    if (!form.homePort.trim()) {
      toast(t('error.port'))
      return
    }
    if (form.pin && !isValidPin(form.pin)) {
      toast(t('error.pin'))
      return
    }
    await updateProfile({
      name: form.name,
      homePort: form.homePort,
      level: form.level,
      emblem: form.emblem,
      pin: form.pin || null,
      removePin: form.removePin
    })
    onClose()
  }

  return (
    <Sheet open={open} onClose={onClose} title={t('account.editTitle')} subtitle={t('nav.account')}>
      <form className="stack" onSubmit={submit}>
        <div className="field">
          <label htmlFor="p-name">{t('checkin.name')}</label>
          <input
            id="p-name"
            className="input"
            value={form.name}
            onChange={(event) => patch('name', event.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="p-port">{t('checkin.port')}</label>
          <input
            id="p-port"
            className="input"
            value={form.homePort}
            onChange={(event) => patch('homePort', event.target.value)}
          />
        </div>
        <div className="field">
          <span className="field__label">{t('checkin.level')}</span>
          <div className="seg">
            {LEVELS.map((level) => (
              <button
                key={level}
                type="button"
                className={form.level === level ? 'is-on' : ''}
                onClick={() => patch('level', level)}
              >
                {t(`level.${level}`)}
              </button>
            ))}
          </div>
        </div>
        <div className="field">
          <span className="field__label">{t('checkin.emblem')}</span>
          <div className="chips">
            {EMBLEMS.map((emblem) => (
              <button
                key={emblem}
                type="button"
                className={`chip ${form.emblem === emblem ? 'is-on' : ''}`}
                onClick={() => patch('emblem', emblem)}
              >
                <EmblemIcon name={emblem} size={15} />
                {t(`emblem.${emblem}`)}
              </button>
            ))}
          </div>
        </div>
        <div className="field">
          <label htmlFor="p-pin">{t('account.pinNew')}</label>
          <input
            id="p-pin"
            className="input"
            type="password"
            inputMode="numeric"
            autoComplete="new-password"
            maxLength={6}
            value={form.pin}
            onChange={(event) => patch('pin', event.target.value.replace(/\D/g, ''))}
            placeholder="••••"
          />
          <span className="field__hint">{t('checkin.pinHint')}</span>
        </div>
        {profile?.pin && (
          <label className="check-item">
            <input
              type="checkbox"
              checked={form.removePin}
              onChange={(event) => patch('removePin', event.target.checked)}
            />
            {t('account.pinRemove')}
          </label>
        )}
        <div className="row" style={{ justifyContent: 'flex-end' }}>
          <button type="button" className="btn btn--ghost" onClick={onClose}>{t('common.cancel')}</button>
          <button type="submit" className="btn btn--gold">
            <Check size={16} />
            {t('account.saveProfile')}
          </button>
        </div>
      </form>
    </Sheet>
  )
}
