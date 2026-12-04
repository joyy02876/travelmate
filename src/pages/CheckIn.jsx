import React, { useState } from 'react'
import { ArrowRight, Check, LockKeyhole, ShieldCheck, Sparkles, UserRound } from 'lucide-react'
import BoardingPass from '../components/BoardingPass'
import Logo from '../components/Logo'
import WaveArt from '../components/WaveArt'
import EmblemIcon from '../components/Emblem'
import { Confirm } from '../components/Ui'
import { useStore } from '../state/Store'
import { EMBLEMS, LEVELS } from '../lib/content'
import { isValidPin } from '../lib/auth'

export default function CheckIn() {
  const { t, state, online, checkIn, createGuest, resume, resetAll } = useStore()
  const profile = state.profile
  const returning = Boolean(profile)
  const [pin, setPin] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [confirm, setConfirm] = useState('')

  const [form, setForm] = useState({
    name: profile?.name || '',
    homePort: profile?.homePort || '',
    level: profile?.level || 'navigator',
    emblem: profile?.emblem || 'wave',
    pin: ''
  })

  const patch = (key, value) => setForm((prev) => ({ ...prev, [key]: value }))

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    if (!form.name.trim()) {
      setError(t('error.name'))
      return
    }
    if (!form.homePort.trim()) {
      setError(t('error.port'))
      return
    }
    if (form.pin && !isValidPin(form.pin)) {
      setError(t('error.pin'))
      return
    }
    setBusy(true)
    try {
      await checkIn({ ...form, pin: form.pin || null })
    } finally {
      setBusy(false)
    }
  }

  const unlock = async (event) => {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      const ok = await resume(pin)
      if (!ok) setError(t('error.pinWrong'))
    } finally {
      setBusy(false)
    }
  }

  const wipeThen = async () => {
    await resetAll()
    setConfirm('')
    setPin('')
    setForm({ name: '', homePort: '', level: 'navigator', emblem: 'wave', pin: '' })
  }

  return (
    <div className="checkin">
      <div className="checkin__brand">
        <Logo to={null} />
      </div>

      <aside className="checkin__art" aria-hidden="true">
        <WaveArt className="horizon" colors={['#04101c', '#175f76', '#d9b878']} />
        <div className="checkin__quote">
          <span className="eyebrow">{t('brand.tagline')}</span>
          <h2 className="display" style={{ margin: '10px 0 12px' }}>
            {t('checkin.quote')}
          </h2>
          <p>{t('checkin.quoteSub')}</p>
        </div>
        <div className="checkin__pass">
          <BoardingPass preview gold />
        </div>
      </aside>

      <section className="checkin__form">
        <div className="checkin__panel">
          <div className="checkin__head">
            <span className="eyebrow">{returning ? t('checkin.returning') : t('checkin.eyebrow')}</span>
            <h1 className="h2">{returning ? t('checkin.returningTitle', { name: profile.name }) : t('checkin.title')}</h1>
            <p className="lede" style={{ margin: 0 }}>{t('checkin.sub')}</p>
          </div>

          {returning ? (
            <form className="stack" onSubmit={unlock}>
              <BoardingPass profile={profile} journey={state.j} compact />
              {profile.pin ? (
                <div className="field">
                  <label htmlFor="return-pin">{t('checkin.pinPrompt')}</label>
                  <input
                    id="return-pin"
                    className="input"
                    type="password"
                    inputMode="numeric"
                    autoComplete="off"
                    maxLength={6}
                    value={pin}
                    onChange={(event) => setPin(event.target.value.replace(/\D/g, ''))}
                    placeholder={t('checkin.pinPh')}
                  />
                </div>
              ) : (
                <p className="small muted" style={{ margin: 0 }}>{t('pass.stored')}</p>
              )}
              {error && <div className="offline-note" role="alert">{error}</div>}
              <button type="submit" className="btn btn--gold btn--block" disabled={busy}>
                <LockKeyhole size={16} />
                {t('checkin.resume')}
                <ArrowRight size={15} />
              </button>
              <div className="row" style={{ justifyContent: 'space-between' }}>
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={() => setConfirm('forgot')}
                >
                  {t('checkin.forgot')}
                </button>
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={() => setConfirm('new')}
                >
                  {t('checkin.newPassenger')}
                </button>
              </div>
            </form>
          ) : (
            <form className="stack" onSubmit={submit}>
              <div className="field">
                <label htmlFor="name">{t('checkin.name')}</label>
                <input
                  id="name"
                  className="input"
                  value={form.name}
                  onChange={(event) => patch('name', event.target.value)}
                  placeholder={t('checkin.namePh')}
                  autoComplete="name"
                />
              </div>
              <div className="field">
                <label htmlFor="port">{t('checkin.port')}</label>
                <input
                  id="port"
                  className="input"
                  value={form.homePort}
                  onChange={(event) => patch('homePort', event.target.value)}
                  placeholder={t('checkin.portPh')}
                  autoComplete="address-level2"
                />
              </div>

              <div className="field">
                <span className="field__label">{t('checkin.level')}</span>
                <div className="seg" role="group" aria-label={t('checkin.level')}>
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
                <span className="field__hint">{t('checkin.levelsHint')}</span>
              </div>

              <div className="field">
                <span className="field__label">{t('checkin.emblem')}</span>
                <div className="chips" role="group" aria-label={t('checkin.emblem')}>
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
                <label htmlFor="pin">{t('checkin.pin')}</label>
                <input
                  id="pin"
                  className="input"
                  type="password"
                  inputMode="numeric"
                  autoComplete="new-password"
                  maxLength={6}
                  value={form.pin}
                  onChange={(event) => patch('pin', event.target.value.replace(/\D/g, ''))}
                  placeholder={t('checkin.pinPh')}
                />
                <span className="field__hint">{t('checkin.pinHint')}</span>
              </div>

              {error && <div className="offline-note" role="alert">{error}</div>}

              <button type="submit" className="btn btn--gold btn--block" disabled={busy}>
                <Check size={16} />
                {t('checkin.submit')}
              </button>

              <button type="button" className="btn btn--line btn--block" onClick={createGuest}>
                <UserRound size={16} />
                {t('checkin.guest')}
              </button>
            </form>
          )}

          {!online && (
            <div className="offline-note">
              <Sparkles size={16} />
              <span>{t('checkin.offlineNote')}</span>
            </div>
          )}

          <div className="row" style={{ gap: 8 }}>
            <span className="badge badge--sea">
              <ShieldCheck size={12} />
              {t('checkin.localNote')}
            </span>
            <span className="badge">{t('misc.localOnly')}</span>
          </div>

          <p className="checkin__foot">{t('misc.crafted')}</p>
        </div>
      </section>

      <Confirm
        open={confirm === 'forgot' || confirm === 'new'}
        title={t('checkin.newConfirmTitle')}
        body={t(confirm === 'forgot' ? 'checkin.forgotConfirm' : 'checkin.newConfirmBody')}
        confirmLabel={t('checkin.confirmWipe')}
        onConfirm={wipeThen}
        onCancel={() => setConfirm('')}
      />
    </div>
  )
}
