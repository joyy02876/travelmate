import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Check,
  CheckCircle2,
  CircleDot,
  Compass,
  Flag,
  Gamepad2,
  Home as HomeIcon,
  Hourglass,
  MapPin,
  Pencil,
  Plus,
  Radio,
  RotateCcw,
  Stamp,
  Users,
  Waves,
  WifiOff
} from 'lucide-react'
import BoardingPass from '../components/BoardingPass'
import { Confirm, PageHead, Sheet } from '../components/Ui'
import { useStore } from '../state/Store'
import { EVENTS, JOURNEY_TYPES, SURF_SPOTS, todayISO } from '../lib/content'

const EVENT_ICONS = {
  signal: WifiOff,
  waves: Waves,
  tunnel: CircleDot,
  flag: Stamp,
  home: HomeIcon,
  family: Users
}

const blankJourney = (lang) => ({
  id: Date.now(),
  name: '',
  from: '',
  to: lang === 'en' ? 'London' : 'Londres',
  type: 'train',
  date: todayISO(),
  dur: 60,
  trav: 1,
  notes: ''
})

export default function Journey() {
  const {
    t,
    state,
    step,
    online,
    simOffline,
    offline,
    signalMode,
    toggleSimulation,
    advance,
    saveJourney,
    resetJourney,
    endJourney,
    toast
  } = useStore()
  const { lang, j, cap, prog, surf, ended } = state
  const [editing, setEditing] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)
  const [form, setForm] = useState(() => (j ? { ...j } : blankJourney(lang)))

  const patch = (key, value) => setForm((prev) => ({ ...prev, [key]: value }))
  const openEditor = () => {
    setForm(j ? { ...j } : blankJourney(lang))
    setEditing(true)
  }

  const submit = (event) => {
    event.preventDefault()
    if (!form.name.trim()) {
      toast(t('journey.nameRequired'))
      return
    }
    if (!form.from.trim() || !form.to.trim()) {
      toast(t('journey.routeRequired'))
      return
    }
    saveJourney({
      ...form,
      name: form.name.trim(),
      from: form.from.trim(),
      to: form.to.trim(),
      dur: Math.max(1, Number(form.dur) || 1),
      trav: Math.max(1, Number(form.trav) || 1)
    })
    setEditing(false)
  }

  const dialClass = signalMode === 'online' ? '' : signalMode === 'unstable' ? 'is-unstable' : 'is-offline'
  const statusKey =
    signalMode === 'offline'
      ? 'signal.statusOffline'
      : signalMode === 'sim'
        ? 'signal.statusSim'
        : signalMode === 'unstable'
          ? 'signal.statusUnstable'
          : 'signal.statusOnline'
  const pins = surf.pins.map((id) => SURF_SPOTS.find((spot) => spot.id === id)).filter(Boolean)

  const ready = [
    { key: 'journey.ready1', on: Boolean(state.profile) },
    { key: 'journey.ready2', on: Boolean(j) },
    { key: 'journey.ready3', on: cap.items.length > 0 },
    {
      key: 'journey.ready4',
      on: Boolean(prog.det) || prog.riddles.length > 0 || Object.keys(prog.mem || {}).length > 0
    },
    { key: 'journey.ready5', on: cap.sealed }
  ]

  if (!j) {
    return (
      <div className="stack">
        <PageHead eyebrow={t('journey.title')} title={t('journey.emptyTitle')} sub={t('journey.emptySub')} />
        <div className="card center stack" style={{ padding: 32, justifyItems: 'center' }}>
          <Compass size={36} className="gold" />
          <button type="button" className="btn btn--gold" onClick={openEditor}>
            <Plus size={16} />
            {t('journey.create')}
          </button>
        </div>
        <JourneyEditor
          open={editing}
          onClose={() => setEditing(false)}
          form={form}
          patch={patch}
          submit={submit}
        />
      </div>
    )
  }

  return (
    <div className="stack-lg">
      <PageHead
        eyebrow={t('journey.title')}
        title={j.name}
        sub={t('journey.sub')}
        actions={
          <>
            <button type="button" className="btn btn--line btn--sm" onClick={openEditor}>
              <Pencil size={14} />
              {t('journey.edit')}
            </button>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setConfirmReset(true)}>
              <RotateCcw size={14} />
              {t('journey.reset')}
            </button>
          </>
        }
      />

      {ended && (
        <div className="feature-band">
          <div className="stack-sm">
            <span className="badge badge--gold">{t('journey.ended')}</span>
            <h2 className="h2 serif" style={{ fontStyle: 'italic' }}>{t('journey.checklist')}</h2>
            <p className="muted" style={{ margin: 0 }}>{t('journey.fragReady', { n: cap.frag.reduce((sum, value) => sum + value, 0) })}</p>
            <div className="row" style={{ marginTop: 6 }}>
              <button type="button" className="btn btn--gold" onClick={resetJourney}>
                <Plus size={16} />
                {t('journey.newJourney')}
              </button>
              <Link to="/capsule" className="btn btn--line">
                <Hourglass size={16} />
                {t('journey.openCapsule')}
              </Link>
            </div>
          </div>
          <div className="wax" aria-hidden="true"><Flag size={28} /></div>
        </div>
      )}

      <div className="journey-hero">
        <div className="card trip-card">
          <div className="between">
            <span className="badge badge--sea">{t(`type.${j.type}`)}</span>
            <span className="tiny faint">{t('journey.progress', { n: step })}</span>
          </div>
          <div className="trip-route">
            <div className="port">
              <small>{t('journey.from')}</small>
              {j.from}
            </div>
            <div className="track" aria-hidden="true">
              <Compass size={17} />
            </div>
            <div className="port" style={{ textAlign: 'right' }}>
              <small>{t('journey.to')}</small>
              {j.to}
            </div>
          </div>
          <div className="trip-meta">
            <div>
              <div className="k">{t('journey.type')}</div>
              <div className="v">{t(`type.${j.type}`)}</div>
            </div>
            <div>
              <div className="k">{t('journey.date')}</div>
              <div className="v">{new Date(`${j.date}T12:00:00`).toLocaleDateString(lang === 'en' ? 'en-GB' : 'fr-FR', { day: '2-digit', month: 'short' })}</div>
            </div>
            <div>
              <div className="k">{t('journey.dur')}</div>
              <div className="v">{j.dur} {t('common.min')}</div>
            </div>
            <div>
              <div className="k">{t('journey.trav')}</div>
              <div className="v">{j.trav} {t(j.trav > 1 ? 'common.travellers' : 'common.traveller')}</div>
            </div>
          </div>
          {j.notes && <p className="small muted" style={{ margin: 0 }}>{j.notes}</p>}
          <div className="row" style={{ marginTop: 2 }}>
            <Link to="/play" className="btn btn--gold btn--sm">
              <Gamepad2 size={15} />
              {t('journey.play')}
            </Link>
            <Link to="/capsule" className="btn btn--line btn--sm">
              <Hourglass size={15} />
              {t('nav.capsule')}
            </Link>
            {!ended && (
              <button type="button" className="btn btn--ghost btn--sm" onClick={endJourney}>
                <Flag size={14} />
                {t('journey.end')}
              </button>
            )}
          </div>
        </div>

        <div className="card signal-panel">
          <div className="row" style={{ flexWrap: 'nowrap', gap: 16 }}>
            <div className={`dial ${dialClass}`} aria-hidden="true">
              <span className="dial__core" />
            </div>
            <div className="stack-sm" style={{ gap: 3 }}>
              <span className="card__label">{t('common.signal')}</span>
              <b>{t(statusKey)}</b>
              <span className="tiny faint">{t('journey.signalSub')}</span>
            </div>
          </div>

          <div className="step-track" role="group" aria-label={t('journey.events')}>
            {EVENTS.map((event) => (
              <button
                key={event.id}
                type="button"
                onClick={advance}
                disabled={!offline || event.id <= step}
                className={event.id < step ? 'is-done' : event.id === step ? 'is-now' : ''}
                aria-label={`${t('signal.step', { n: event.id })}`}
              >
                <span className="pip" />
                0{event.id}
              </button>
            ))}
          </div>

          {online ? (
            <button
              type="button"
              className={`btn ${simOffline ? 'btn--line' : 'btn--gold'} btn--sm btn--block`}
              onClick={toggleSimulation}
            >
              <Radio size={15} />
              {simOffline ? t('journey.restore') : t('journey.cut')}
            </button>
          ) : (
            <div className="offline-note">
              <WifiOff size={16} />
              <span>{t('journey.auto')}</span>
            </div>
          )}

          <button
            type="button"
            className="btn btn--ghost btn--sm btn--block"
            onClick={advance}
            disabled={!offline || step >= 6}
          >
            {t('journey.skip')}
            <ArrowRight size={14} />
          </button>
          <p className="field__hint" style={{ margin: 0 }}>{t('journey.simNote')}</p>
        </div>
      </div>

      <div className="grid grid-2">
        <section className="card">
          <div className="between" style={{ marginBottom: 8 }}>
            <div>
              <span className="card__label">{t('journey.signalTitle')}</span>
              <h3 className="h3 serif" style={{ margin: '4px 0 0' }}>{t('journey.events')}</h3>
            </div>
            <span className={`badge ${signalMode === 'online' ? 'badge--sea' : signalMode === 'unstable' ? 'badge--gold' : 'badge--coral'}`}>
              {t(statusKey)}
            </span>
          </div>
          <div className="event-list">
            {EVENTS.map((event) => {
              const Icon = EVENT_ICONS[event.icon] || Waves
              const copy = event[lang] || event.fr
              return (
                <div
                  key={event.id}
                  className={`event-item ${event.id < step ? 'is-done' : event.id === step ? 'is-now' : ''}`}
                >
                  <span className="ic"><Icon size={14} /></span>
                  <div className="stack-sm" style={{ gap: 2 }}>
                    <b>{copy.title}</b>
                    <span className="tiny faint">{copy.msg}</span>
                  </div>
                  <span className="tag">
                    {event.id < step ? t('history.opened') : event.id === step ? t('signal.step', { n: event.id }) : ''}
                  </span>
                </div>
              )
            })}
          </div>
        </section>

        <div className="stack">
          <section className="card">
            <span className="card__label">{t('journey.checklist')}</span>
            <h3 className="h3 serif" style={{ margin: '4px 0 12px' }}>{t('home.howTitle')}</h3>
            <div className="checklist">
              {ready.map((item) => (
                <div key={item.key} className={`ready-item ${item.on ? 'is-on' : ''}`}>
                  <span className="tick">{item.on ? <Check size={12} /> : null}</span>
                  {t(item.key)}
                </div>
              ))}
            </div>
          </section>

          <section className="card">
            <div className="between">
              <span className="card__label">{t('journey.pins')}</span>
              <Link to="/surf" className="spot__cta">
                {t('nav.surf')}
                <ArrowRight size={13} />
              </Link>
            </div>
            {pins.length ? (
              <div className="spot-pins" style={{ marginTop: 10 }}>
                {pins.map((spot) => (
                  <span className="spot-pin" key={spot.id}>{spot.name}</span>
                ))}
              </div>
            ) : (
              <p className="small muted" style={{ margin: '8px 0 0' }}>{t('journey.noPins')}</p>
            )}
          </section>

          <section className="card card--quiet">
            <div className="row" style={{ gap: 8 }}>
              <MapPin size={15} className="gold" />
              <span className="small muted">{t('checkin.localNote')}</span>
            </div>
          </section>
        </div>
      </div>

      <BoardingPass profile={state.profile} journey={j} compact className="rise" />

      <JourneyEditor
        open={editing}
        onClose={() => setEditing(false)}
        form={form}
        patch={patch}
        submit={submit}
      />

      <Confirm
        open={confirmReset}
        title={t('journey.resetTitle')}
        body={t('journey.resetBody')}
        confirmLabel={t('journey.newJourney')}
        onConfirm={() => {
          resetJourney()
          setConfirmReset(false)
        }}
        onCancel={() => setConfirmReset(false)}
      />
    </div>
  )
}

function JourneyEditor({ open, onClose, form, patch, submit }) {
  const { t } = useStore()
  return (
    <Sheet open={open} onClose={onClose} title={t('journey.editTitle')} subtitle={t('journey.title')}>
      <form className="stack" onSubmit={submit}>
        <div className="field">
          <label htmlFor="j-name">{t('journey.name')}</label>
          <input
            id="j-name"
            className="input"
            value={form.name}
            onChange={(event) => patch('name', event.target.value)}
            placeholder={t('journey.namePh')}
          />
        </div>
        <div className="grid grid-2">
          <div className="field">
            <label htmlFor="j-from">{t('journey.from')}</label>
            <input
              id="j-from"
              className="input"
              value={form.from}
              onChange={(event) => patch('from', event.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="j-to">{t('journey.to')}</label>
            <input
              id="j-to"
              className="input"
              value={form.to}
              onChange={(event) => patch('to', event.target.value)}
            />
          </div>
        </div>
        <div className="field">
          <label htmlFor="j-type">{t('journey.type')}</label>
          <select
            id="j-type"
            className="select"
            value={form.type}
            onChange={(event) => patch('type', event.target.value)}
          >
            {JOURNEY_TYPES.map((type) => (
              <option key={type} value={type}>{t(`type.${type}`)}</option>
            ))}
          </select>
        </div>
        <div className="grid grid-2">
          <div className="field">
            <label htmlFor="j-date">{t('journey.date')}</label>
            <input
              id="j-date"
              className="input"
              type="date"
              value={form.date}
              onChange={(event) => patch('date', event.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="j-dur">{t('journey.dur')}</label>
            <input
              id="j-dur"
              className="input"
              type="number"
              min="1"
              inputMode="numeric"
              value={form.dur}
              onChange={(event) => patch('dur', event.target.value)}
            />
          </div>
        </div>
        <div className="field">
          <span className="field__label">{t('journey.trav')}</span>
          <div className="stepper">
            <button
              type="button"
              onClick={() => patch('trav', Math.max(1, Number(form.trav) - 1))}
              aria-label="-"
            >
              −
            </button>
            <output>{form.trav}</output>
            <button
              type="button"
              onClick={() => patch('trav', Math.min(9, Number(form.trav) + 1))}
              aria-label="+"
            >
              +
            </button>
          </div>
        </div>
        <div className="field">
          <label htmlFor="j-notes">{t('journey.notes')}</label>
          <textarea
            id="j-notes"
            className="textarea"
            rows="3"
            value={form.notes}
            onChange={(event) => patch('notes', event.target.value)}
          />
        </div>
        <div className="row" style={{ justifyContent: 'flex-end' }}>
          <button type="button" className="btn btn--ghost" onClick={onClose}>{t('common.cancel')}</button>
          <button type="submit" className="btn btn--gold">
            <CheckCircle2 size={16} />
            {t('journey.save')}
          </button>
        </div>
      </form>
    </Sheet>
  )
}
