import React from 'react'
import { Waves } from 'lucide-react'
import { useStore } from '../state/Store'
import { Mark } from './Logo'

function formatDate(value, lang) {
  if (!value) return '—'
  const date = new Date(`${value}T12:00:00`)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString(lang === 'en' ? 'en-GB' : 'fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })
}

export default function BoardingPass({
  profile,
  journey,
  compact = false,
  gold = false,
  preview = false,
  className = ''
}) {
  const { t, state } = useStore()
  const lang = state.lang
  const name = preview ? t('pass.previewName') : profile?.name || t('pass.previewName')
  const homePort = preview ? t('pass.previewPort') : profile?.homePort || t('pass.previewPort')
  const from = journey?.from || homePort
  const to = journey?.to || t('pass.sea')
  const date = journey?.date || new Date().toISOString().slice(0, 10)
  const level = t(`level.${profile?.level || 'navigator'}`)
  const tag = gold ? 'OFFLINE' : t('pass.gate')

  return (
    <div
      className={`pass ${gold ? 'pass--gold' : ''} ${compact ? 'pass--compact' : ''} ${className}`}
      aria-label={`${t('pass.kicker')} — ${name}`}
    >
      <div className="pass__body">
        <div className="pass__head">
          <span className="pass__brand">
            <Mark size={22} />
            TRAVELMATE
          </span>
          <span className="pass__tag">{tag}</span>
        </div>

        <div className="pass__route">
          <div className="pass__port">
            <small>{t('pass.from')}</small>
            {from}
          </div>
          <div className="pass__arrow" aria-hidden="true">
            <Waves size={14} />
          </div>
          <div className="pass__port" style={{ textAlign: 'right' }}>
            <small>{t('pass.to')}</small>
            {to}
          </div>
        </div>

        <div className="pass__meta">
          <div>
            <div className="pass__label">{t('pass.passenger')}</div>
            <div className="pass__value">{name}</div>
          </div>
          <div>
            <div className="pass__label">{t('pass.homePort')}</div>
            <div className="pass__value">{homePort}</div>
          </div>
          <div>
            <div className="pass__label">{t('pass.date')}</div>
            <div className="pass__value">{formatDate(date, lang)}</div>
          </div>
        </div>

        <div className="pass__perf" aria-hidden="true" />

        <div className="pass__foot">
          <div className="pass__seat" style={{ textAlign: 'left' }}>
            <div className="pass__label">{t('pass.class')}</div>
            <div className="pass__value">{level}</div>
          </div>
          <div className="pass__code" aria-hidden="true" />
          <div className="pass__seat">
            <div className="pass__label">{t('pass.seat')}</div>
            <div className="pass__value">{t('pass.classValue')}</div>
          </div>
        </div>
      </div>
    </div>
  )
}
