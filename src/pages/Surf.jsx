import React, { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { MapPin, Pin, Telescope, Waves, WifiOff } from 'lucide-react'
import SpotCard from '../components/SpotCard'
import WaveArt from '../components/WaveArt'
import { EmptyState, PageHead, Sheet } from '../components/Ui'
import { useStore } from '../state/Store'
import { SURF_SPOTS } from '../lib/content'

const LEVELS = ['beginner', 'intermediate', 'advanced', 'expert']

export default function Surf() {
  const { t, state, togglePin, addPred, toast } = useStore()
  const { lang, surf, profile } = state
  const [params, setParams] = useSearchParams()
  const [level, setLevel] = useState('all')
  const [onlyPins, setOnlyPins] = useState(false)

  const selected = SURF_SPOTS.find((spot) => spot.id === params.get('spot'))
  const list = SURF_SPOTS.filter((spot) => {
    if (level !== 'all' && spot.level !== level) return false
    if (onlyPins && !surf.pins.includes(spot.id)) return false
    return true
  })

  const open = (spot) => setParams({ spot: spot.id })
  const close = () => setParams({})
  const pinned = selected ? surf.pins.includes(selected.id) : false

  const predict = () => {
    if (!selected) return
    addPred({
      id: `${Date.now()}`,
      author: profile?.name || t('common.guest'),
      cat: 'place',
      text: `${selected.name} · ${selected.place[lang]}`,
      at: Date.now()
    })
    toast(t('surf.predictToast'))
  }

  return (
    <div className="stack-lg">
      <PageHead
        eyebrow={t('nav.surf')}
        title={t('surf.title')}
        sub={t('surf.sub')}
        actions={
          <span className="badge badge--sea">
            <WifiOff size={12} />
            {t('surf.offline')}
          </span>
        }
      />

      <div className="chips" role="group" aria-label={t('surf.title')}>
        <button
          type="button"
          className={`chip ${level === 'all' && !onlyPins ? 'is-on' : ''}`}
          onClick={() => {
            setLevel('all')
            setOnlyPins(false)
          }}
        >
          <Waves size={14} />
          {t('surf.all')}
        </button>
        {LEVELS.map((item) => (
          <button
            key={item}
            type="button"
            className={`chip ${level === item ? 'is-on' : ''}`}
            onClick={() => {
              setLevel(item)
              setOnlyPins(false)
            }}
          >
            {t(`surf.${item}`)}
          </button>
        ))}
        <button
          type="button"
          className={`chip ${onlyPins ? 'is-on' : ''}`}
          onClick={() => {
            setOnlyPins((value) => !value)
            setLevel('all')
          }}
        >
          <Pin size={14} />
          {t('surf.pinned')}
          {surf.pins.length > 0 && ` · ${surf.pins.length}`}
        </button>
      </div>

      <div className="between">
        <span className="small muted">{t('surf.count', { n: list.length })}</span>
        <span className="tiny faint">{t('surf.offline')}</span>
      </div>

      {list.length ? (
        <div className="spot-grid">
          {list.map((spot) => (
            <SpotCard key={spot.id} spot={spot} onOpen={open} />
          ))}
        </div>
      ) : (
        <EmptyState icon={<MapPin size={24} />} title={t('surf.empty')}>
          {t('surf.offline')}
        </EmptyState>
      )}

      <Sheet
        open={Boolean(selected)}
        onClose={close}
        title={selected?.name || ''}
        subtitle={selected ? `${selected.place[lang]} · ${selected.country}` : ''}
      >
        {selected && (
          <>
            <div className="spot-detail__art">
              <WaveArt colors={selected.palette} />
            </div>
            <div className="row">
              <span className="badge badge--sea">{t(`surf.${selected.level}`)}</span>
              <span className="badge badge--gold">{selected.season[lang]}</span>
              {pinned && <span className="badge"><Pin size={12} />{t('surf.saved')}</span>}
            </div>
            <p className="small muted" style={{ margin: 0 }}>{selected.desc[lang]}</p>

            <div className="kv">
              <div>
                <div className="k">{t('common.wave')}</div>
                <div className="v">{selected.wave[lang]}</div>
              </div>
              <div>
                <div className="k">{t('common.swell')}</div>
                <div className="v">{selected.swell[lang]}</div>
              </div>
              <div>
                <div className="k">{t('common.season')}</div>
                <div className="v">{selected.season[lang]}</div>
              </div>
              <div>
                <div className="k">{t('surf.bestFor')}</div>
                <div className="v">{t(`surf.${selected.level}`)}</div>
              </div>
            </div>

            <div className="card card--quiet">
              <div className="card__label">{t('surf.travelNote')}</div>
              <p className="small" style={{ margin: '6px 0 0' }}>{selected.travel[lang]}</p>
            </div>

            <div className="row" style={{ justifyContent: 'space-between' }}>
              <button type="button" className="btn btn--line btn--sm" onClick={() => togglePin(selected.id)}>
                <Pin size={14} />
                {pinned ? t('surf.unpin') : t('surf.pin')}
              </button>
              <button type="button" className="btn btn--gold btn--sm" onClick={predict}>
                <Telescope size={14} />
                {t('surf.predict')}
              </button>
            </div>
          </>
        )}
      </Sheet>
    </div>
  )
}
