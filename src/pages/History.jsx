import React from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarDays,
  Compass,
  Download,
  Hourglass,
  Lock,
  MapPin
} from 'lucide-react'
import BoardingPass from '../components/BoardingPass'
import { EmptyState, PageHead } from '../components/Ui'
import { useStore } from '../state/Store'

function formatDate(value, lang) {
  if (!value) return '—'
  return new Date(value).toLocaleDateString(lang === 'en' ? 'en-GB' : 'fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })
}

function downloadRecord(record) {
  const blob = new Blob([JSON.stringify(record, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `travelmate-memory-${record.id}.json`
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}

export default function History() {
  const { t, state } = useStore()
  const { id } = useParams()
  const { lang, hist, profile } = state

  if (id) {
    const record = hist.find((entry) => String(entry.id) === id)
    if (!record) {
      return (
        <EmptyState
          icon={<MapPin size={24} />}
          title={t('history.empty')}
          action={<Link to="/history" className="btn btn--line">{t('history.back')}</Link>}
        >
          {t('history.emptySub')}
        </EmptyState>
      )
    }

    const { cap, j } = record
    const fragCount = cap.frag.reduce((sum, value) => sum + value, 0)

    return (
      <div className="stack-lg">
        <PageHead
          eyebrow={t('history.memory')}
          title={cap.name}
          sub={`${j.from} → ${j.to}`}
          actions={
            <>
              <button type="button" className="btn btn--line btn--sm" onClick={() => downloadRecord(record)}>
                <Download size={14} />
                {t('reader.export')}
              </button>
              <Link to="/history" className="btn btn--ghost btn--sm">
                <ArrowLeft size={14} />
                {t('history.back')}
              </Link>
            </>
          }
        />

        <div className="memory">
          <div className="card memory-hero">
            <span className="eyebrow">{t('reader.capsule')}</span>
            <h1 className="serif" style={{ fontStyle: 'italic' }}>{j.name}</h1>
            <div className="row" style={{ justifyContent: 'center' }}>
              <span className="badge badge--gold">
                <CalendarDays size={12} />
                {formatDate(record.ended, lang)}
              </span>
              <span className="badge badge--sea">{t('common.fragments')} {fragCount} / 3</span>
              <span className="badge">
                <Lock size={12} />
                {cap.opened ? t('history.opened') : t('history.notOpened')}
              </span>
            </div>
            <p className="small muted" style={{ margin: '10px auto 0', maxWidth: '44ch' }}>
              {cap.opened ? t('reader.sub') : t('history.notOpened')}
            </p>
          </div>

          <BoardingPass profile={profile} journey={j} gold compact />

          {cap.opened ? (
            <>
              <section className="stack">
                <h2 className="h3 serif">{t('reader.capsule')}</h2>
                {cap.items.length ? (
                  cap.items.map((item) => (
                    <article className="card memory-card" key={item.id}>
                      <div className="between">
                        <b>{item.author}</b>
                        <span className="tiny faint">{formatDate(item.at, lang)}</span>
                      </div>
                      {item.msg && <p>{item.msg}</p>}
                      {item.pred && (
                        <div className="note__tags">
                          <span className="badge badge--gold">{t('capsule.pred')}</span>
                          <span className="small muted">{item.pred}</span>
                        </div>
                      )}
                      {item.drawing && (
                        <img className="drawing" src={item.drawing} alt={t('capsule.drawing')} />
                      )}
                    </article>
                  ))
                ) : (
                  <p className="small muted">{t('capsule.empty')}</p>
                )}
              </section>

              {cap.preds.length > 0 && (
                <section className="stack">
                  <h2 className="h3 serif">{t('reader.preds')}</h2>
                  <div className="grid grid-2">
                    {cap.preds.map((entry) => (
                      <article className="card memory-card" key={entry.id}>
                        <div className="between">
                          <b>{entry.author}</b>
                          <span className="badge badge--sea">{t(`cat.${entry.cat}`)}</span>
                        </div>
                        <p>{entry.text}</p>
                      </article>
                    ))}
                  </div>
                </section>
              )}
            </>
          ) : (
            <EmptyState icon={<Lock size={24} />} title={t('history.notOpened')}>
              {t('capsule.locked')}
            </EmptyState>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="stack-lg">
      <PageHead
        eyebrow={t('nav.history')}
        title={t('history.title')}
        sub={t('history.sub')}
        actions={
          <Link to="/journey" className="btn btn--line btn--sm">
            <Compass size={14} />
            {t('nav.journey')}
          </Link>
        }
      />

      {hist.length === 0 ? (
        <EmptyState
          icon={<Hourglass size={24} />}
          title={t('history.empty')}
          action={<Link to="/journey" className="btn btn--gold">{t('journey.create')}</Link>}
        >
          {t('history.emptySub')}
        </EmptyState>
      ) : (
        <div className="log-list">
          {hist.map((record) => {
            const { cap, j } = record
            const status = cap.opened
              ? { key: 'history.opened', cls: 'badge--sea' }
              : cap.sealed
                ? { key: 'history.sealed', cls: 'badge--gold' }
                : { key: 'history.draft', cls: '' }
            return (
              <div className="card log-item" key={record.id}>
                <div className="stack-sm" style={{ gap: 6 }}>
                  <div className="log-item__route">
                    {j.from}
                    <Compass size={15} className="gold" />
                    {j.to}
                  </div>
                  <div className="log-item__meta">
                    <span>{j.name}</span>
                    <span>{formatDate(record.ended, lang)}</span>
                    <span>{cap.items.length} {t(cap.items.length === 1 ? 'capsule.item' : 'capsule.items')}</span>
                    <span>{t('common.fragments')} {cap.frag.reduce((sum, value) => sum + value, 0)} / 3</span>
                  </div>
                </div>
                <div className="row">
                  <span className={`badge ${status.cls}`}>{t(status.key)}</span>
                  <Link to={`/history/${record.id}`} className="btn btn--line btn--sm">
                    {t('history.record', { date: formatDate(record.ended, lang) })}
                  </Link>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
