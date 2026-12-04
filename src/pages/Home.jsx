import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Anchor,
  ArrowRight,
  Compass,
  Download,
  Gamepad2,
  Hourglass,
  Layers,
  MapPin,
  ScrollText,
  Search,
  ShieldCheck,
  Sparkles,
  Telescope,
  Users,
  Waves,
  WifiOff
} from 'lucide-react'
import BoardingPass from '../components/BoardingPass'
import WaveArt from '../components/WaveArt'
import SpotCard from '../components/SpotCard'
import { SectionHead } from '../components/Ui'
import { useStore } from '../state/Store'
import { SURF_SPOTS } from '../lib/content'

const STEPS = [
  { key: 'home.step1', icon: Compass },
  { key: 'home.step2', icon: WifiOff },
  { key: 'home.step3', icon: Sparkles },
  { key: 'home.step4', icon: ArrowRight }
]

const GAMES = [
  { key: 'detective', icon: Search },
  { key: 'riddles', icon: ScrollText },
  { key: 'memory', icon: Layers },
  { key: 'pred', icon: Telescope },
  { key: 'crew', icon: Users }
]

export default function Home() {
  const { t, state, canInstall, install } = useStore()
  const navigate = useNavigate()
  const pins = state.surf.pins
    .map((id) => SURF_SPOTS.find((spot) => spot.id === id))
    .filter(Boolean)
  const eventsLabel = state.ended ? t('journey.ended') : state.j ? state.j.name : t('home.capsuleEmpty')

  return (
    <div className="stack-lg">
      <section className="hero">
        <div className="hero__copy rise">
          <span className="eyebrow">{t('home.eyebrow')}</span>
          <h1 className="display hero__title">
            <span className="line">{t('home.title1')}</span>
            <em className="line">{t('home.title2')}</em>
          </h1>
          <p className="lede hero__sub">{t('home.sub')}</p>
          <div className="hero__cta">
            <Link to="/journey" className="btn btn--gold">
              <Compass size={16} />
              {t('home.cta')}
            </Link>
            <Link to="/play" className="btn btn--line">
              <Gamepad2 size={16} />
              {t('home.cta2')}
            </Link>
          </div>
          <div className="hero__trust">
            <span>
              <WifiOff size={13} />
              {t('home.trust1')}
            </span>
            <span>
              <ShieldCheck size={13} />
              {t('home.trust2')}
            </span>
            <span>
              <Anchor size={13} />
              {t('home.trust3')}
            </span>
          </div>
          <div className="stat-row" style={{ marginTop: 6 }}>
            <div className="stat">
              <b>3</b>
              <span>{t('home.stat1')}</span>
            </div>
            <span className="sep" />
            <div className="stat">
              <b>10</b>
              <span>{t('home.stat2')}</span>
            </div>
            <span className="sep" />
            <div className="stat">
              <b>0</b>
              <span>{t('home.stat3')}</span>
            </div>
          </div>
        </div>

        <div className="hero__visual rise rise-2">
          <div className="hero__ring" aria-hidden="true" />
          <div className="hero__pass">
            <BoardingPass profile={state.profile} journey={state.j} gold />
          </div>
          <WaveArt className="hero__wave" colors={['#04101c', '#1b6178', '#d9b878']} />
        </div>
      </section>

      <section className="section">
        <SectionHead
          eyebrow={t('home.howEyebrow')}
          title={t('home.howTitle')}
          sub={t('home.howSub')}
        />
        <div className="steps">
          {STEPS.map((step, index) => {
            const Icon = step.icon
            return (
              <article className="step rise" style={{ animationDelay: `${index * 0.06}s` }} key={step.key}>
                <span className="step__num">0{index + 1}</span>
                <Icon className="step__icon" size={20} />
                <h4>{t(`${step.key}`)}</h4>
                <p>{t(`${step.key}d`)}</p>
              </article>
            )
          })}
        </div>
      </section>

      <section className="section">
        <SectionHead
          eyebrow={t('home.gamesEyebrow')}
          title={t('home.gamesTitle')}
          sub={t('home.gamesSub')}
          action={
            <Link to="/play" className="btn btn--line btn--sm">
              {t('home.gamesCta')}
              <ArrowRight size={14} />
            </Link>
          }
        />
        <div className="grid grid-auto">
          {GAMES.map((game) => {
            const Icon = game.icon
            return (
              <Link key={game.key} to="/play" className="card game-card" style={{ textDecoration: 'none' }}>
                <div className="game-card__head">
                  <span className={`game-icon${game.key === 'memory' ? ' game-icon--sea' : ''}`}>
                    <Icon size={21} />
                  </span>
                  <div className="stack-sm" style={{ gap: 4 }}>
                    <b className="serif" style={{ fontSize: '1.05rem' }}>{t(`game.${game.key}.title`)}</b>
                    <span className="small muted">{t(`game.${game.key}.desc`)}</span>
                  </div>
                </div>
                <span className="spot__cta">
                  {t('nav.play')}
                  <ArrowRight size={13} />
                </span>
              </Link>
            )
          })}
        </div>
      </section>

      <section className="section">
        <SectionHead
          eyebrow={t('home.spotsEyebrow')}
          title={t('home.spotsTitle')}
          sub={t('home.spotsSub')}
          action={
            <Link to="/surf" className="btn btn--line btn--sm">
              {t('home.spotsCta')}
              <ArrowRight size={14} />
            </Link>
          }
        />
        <div className="spot-grid">
          {SURF_SPOTS.slice(0, 3).map((spot) => (
            <SpotCard key={spot.id} spot={spot} onOpen={() => navigate(`/surf?spot=${spot.id}`)} />
          ))}
        </div>

        <div className="card card--quiet" style={{ marginTop: 16 }}>
          <div className="between">
            <div className="row">
              <MapPin size={16} className="gold" />
              <b>{t('home.pinsTitle')}</b>
              <span className="badge badge--gold">{pins.length}</span>
            </div>
            <Link to="/surf" className="spot__cta">
              {t('surf.pinned')}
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
            <p className="small muted" style={{ margin: '8px 0 0' }}>{t('home.noPins')}</p>
          )}
        </div>
      </section>

      <section className="section">
        <SectionHead
          eyebrow={t('home.capsuleEyebrow')}
          title={t('home.capsuleTitle')}
          sub={t('home.capsuleSub')}
        />
        <div className="feature-band">
          <div className="stack-sm">
            <span className="eyebrow">{eventsLabel}</span>
            <h2 className="h2 serif" style={{ fontStyle: 'italic' }}>
              {state.cap.sealed ? state.cap.name : t('home.capsuleEmpty')}
            </h2>
            <p className="muted" style={{ margin: 0, maxWidth: '46ch' }}>{t('capsule.sub')}</p>
            <div className="row" style={{ marginTop: 6 }}>
              <Link to="/capsule" className="btn btn--gold">
                <Hourglass size={16} />
                {t('home.capsuleCta')}
              </Link>
              {canInstall && (
                <button type="button" className="btn btn--line" onClick={install}>
                  <Download size={16} />
                  {t('home.install')}
                </button>
              )}
            </div>
          </div>
          <div className="wax" aria-hidden="true">
            <Waves size={30} />
          </div>
        </div>
      </section>

    </div>
  )
}
