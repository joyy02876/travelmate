import React from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, Plane, Radio, Wifi, WifiOff } from 'lucide-react'
import { Sheet } from './Ui'
import { useStore } from '../state/Store'
import { EVENTS } from '../lib/content'

export default function SignalSheet({ open, onClose }) {
  const {
    t,
    state,
    online,
    simOffline,
    signalMode,
    step,
    toggleSimulation
  } = useStore()
  const navigate = useNavigate()

  const statusKey =
    signalMode === 'offline'
      ? 'signal.statusOffline'
      : signalMode === 'sim'
        ? 'signal.statusSim'
        : signalMode === 'unstable'
          ? 'signal.statusUnstable'
          : 'signal.statusOnline'

  const event = step > 0 ? EVENTS[step - 1] : null
  const eventCopy = event ? event[state.lang] || event.fr : null
  const dialClass =
    signalMode === 'online' ? '' : signalMode === 'unstable' ? 'is-unstable' : 'is-offline'

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={t('signal.sheetTitle')}
      subtitle={t('common.signal')}
    >
      <div className="card card--quiet" style={{ padding: 16 }}>
        <div className="row" style={{ gap: 16, flexWrap: 'nowrap' }}>
          <div className={`dial ${dialClass}`} style={{ width: 62, height: 62 }} aria-hidden="true">
            <span className="dial__core" style={{ width: 18, height: 18 }} />
          </div>
          <div className="stack-sm" style={{ gap: 3 }}>
            <b style={{ fontSize: '.95rem' }}>{t(statusKey)}</b>
            <span className="small muted">{t('signal.sheetText')}</span>
          </div>
        </div>
      </div>

      <div className="kv">
        <div>
          <div className="k">{t('signal.realNetwork')}</div>
          <div className="v row" style={{ gap: 6 }}>
            {online ? <Wifi size={14} /> : <WifiOff size={14} />}
            {online ? t('common.online') : t('common.offline')}
          </div>
        </div>
        <div>
          <div className="k">{t('signal.simulated')}</div>
          <div className="v row" style={{ gap: 6 }}>
            <Radio size={14} />
            {simOffline ? t('common.offline') : '—'}
          </div>
        </div>
      </div>

      {step > 0 && eventCopy && (
        <div className="card card--quiet" style={{ padding: 14 }}>
          <div className="between" style={{ alignItems: 'baseline' }}>
            <span className="card__label">{t('signal.step', { n: step })}</span>
            <span className="badge badge--gold">{eventCopy.title}</span>
          </div>
          <p className="small" style={{ margin: '8px 0 0' }}>{eventCopy.msg}</p>
          <div className="step-track" style={{ marginTop: 10 }} aria-hidden="true">
            {EVENTS.map((item) => (
              <span
                key={item.id}
                className={`pip ${item.id < step ? 'is-done' : item.id === step ? 'is-now' : ''}`}
                style={{
                  height: 3,
                  borderRadius: 3,
                  background:
                    item.id < step
                      ? 'linear-gradient(90deg, var(--sea-2), var(--sea))'
                      : item.id === step
                        ? 'linear-gradient(90deg, var(--gold-3), var(--gold-2))'
                        : 'rgba(255,255,255,.08)'
                }}
              />
            ))}
          </div>
        </div>
      )}

      {online ? (
        <div className="stack-sm">
          <button
            type="button"
            className={`btn ${simOffline ? 'btn--line' : 'btn--gold'} btn--block`}
            onClick={toggleSimulation}
          >
            <Radio size={16} />
            {simOffline ? t('signal.restore') : t('signal.cut')}
          </button>
          <p className="field__hint" style={{ margin: 0 }}>{t('signal.simNote')}</p>
        </div>
      ) : (
        <div className="offline-note">
          <Plane size={16} />
          <span>{t('signal.auto')}</span>
        </div>
      )}

      <p className="small muted" style={{ margin: 0 }}>{t('signal.explain')}</p>

      <div className="row" style={{ justifyContent: 'space-between', marginTop: 2 }}>
        <button
          type="button"
          className="btn btn--line btn--sm"
          onClick={() => {
            onClose()
            navigate('/journey')
          }}
        >
          {t('signal.link')}
          <ArrowRight size={14} />
        </button>
        <button type="button" className="btn btn--ghost btn--sm" onClick={onClose}>
          {t('common.close')}
        </button>
      </div>
    </Sheet>
  )
}
