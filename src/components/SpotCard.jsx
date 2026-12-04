import React from 'react'
import { ArrowRight, Pin } from 'lucide-react'
import WaveArt from './WaveArt'
import { useStore } from '../state/Store'

export default function SpotCard({ spot, onOpen }) {
  const { t, state } = useStore()
  const lang = state.lang
  const pinned = state.surf.pins.includes(spot.id)

  return (
    <button
      type="button"
      className={`spot${pinned ? ' is-pinned' : ''}`}
      onClick={() => onOpen(spot)}
      aria-label={`${spot.name} — ${t('surf.detail')}`}
    >
      <div className="spot__art">
        <WaveArt colors={spot.palette} />
        <span className="spot__flag">{spot.cc}</span>
        {pinned && (
          <span className="spot__pin">
            <Pin size={14} />
          </span>
        )}
      </div>
      <div className="spot__body">
        <div>
          <div className="spot__name">{spot.name}</div>
          <div className="spot__place">
            {spot.place[lang]} · {spot.country}
          </div>
        </div>
        <div className="spot__meta">
          <span className="badge badge--sea">{t(`surf.${spot.level}`)}</span>
          <span className="badge">{spot.season[lang]}</span>
        </div>
        <div className="between" style={{ gap: 8 }}>
          <span className="spot__cta">
            {t('surf.detail')}
            <ArrowRight size={13} />
          </span>
          <span className="tiny muted">{spot.swell[lang]}</span>
        </div>
      </div>
    </button>
  )
}
