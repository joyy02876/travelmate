import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Check,
  CircleHelp,
  Compass,
  Fish,
  Grid3X3,
  Layers,
  Lightbulb,
  MapPin,
  Plus,
  RefreshCw,
  ScrollText,
  Shuffle,
  Sparkles,
  Telescope,
  Timer,
  Trophy,
  Users,
  WifiOff
} from 'lucide-react'
import { FragMeter, PageHead } from '../components/Ui'
import { useStore } from '../state/Store'
import {
  CHALLENGES,
  DECK_EMOJIS,
  MEMORY_SIZES,
  MEMORY_SYMBOLS,
  PRED_CATEGORIES,
  RIDDLES,
  SURF_SPOTS,
  normalizeAnswer,
  shuffle
} from '../lib/content'

const DETECTIVE_TARGET = '🐠'

const DIRECTIONS = [
  { key: 'north', deg: 0 },
  { key: 'east', deg: 90 },
  { key: 'south', deg: 180 },
  { key: 'west', deg: 270 }
]

const SCRAMBLE_SPOTS = SURF_SPOTS.filter((spot) => !spot.name.includes(' '))
const TTT_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6]
]

const pick = (list) => list[Math.floor(Math.random() * list.length)]

function scrambleName(name) {
  let next = shuffle(name.split('')).join('')
  let tries = 0
  while (next === name && tries < 6) {
    next = shuffle(name.split('')).join('')
    tries += 1
  }
  return next
}

function buildSpotRound() {
  const target = pick(SURF_SPOTS)
  const decoys = shuffle(SURF_SPOTS.filter((spot) => spot.id !== target.id)).slice(0, 2)
  return { target, options: shuffle([target, ...decoys]) }
}

function tttWinner(board) {
  const line = TTT_LINES.find(([a, b, c]) => board[a] && board[a] === board[b] && board[a] === board[c])
  if (line) return board[line[0]]
  if (board.every(Boolean)) return 'draw'
  return null
}

function buildDetective() {
  const pool = DECK_EMOJIS.filter((emoji) => emoji !== DETECTIVE_TARGET)
  const count = 5 + Math.floor(Math.random() * 5)
  const cells = shuffle([
    ...Array(count).fill(DETECTIVE_TARGET),
    ...Array(36 - count)
      .fill(null)
      .map(() => pool[Math.floor(Math.random() * pool.length)])
  ])
  return { cells, count }
}

function buildDeck(pairs) {
  const symbols = MEMORY_SYMBOLS.slice(0, pairs)
  return shuffle([...symbols, ...symbols])
}

export default function Play() {
  const { t, state, offline } = useStore()
  const { cap } = state

  return (
    <div className="stack-lg">
      <PageHead
        eyebrow={t('nav.play')}
        title={t('play.title')}
        sub={t('play.sub')}
        actions={
          <Link to="/capsule" className="btn btn--line btn--sm">
            {cap.sealed ? t('capsule.title') : t('play.goCapsule')}
            <ArrowRight size={14} />
          </Link>
        }
      />

      <div className={`card perk ${offline ? 'is-live' : ''}`}>
        <span className="perk__icon">
          <WifiOff size={20} />
        </span>
        <div className="perk__copy">
          <span className="card__label">{offline ? t('play.perkLive') : t('play.perkOnline')}</span>
          <b>{t('play.perkTitle')}</b>
          <span className="tiny faint">{t('play.perkBody')}</span>
        </div>
        <span className="badge badge--gold">{t('play.perkBadge')}</span>
      </div>

      <div className="card play-head">
        <div className="between">
          <div className="row">
            <span className="badge badge--gold">{t('play.meter')}</span>
            <span className="small muted">{t('capsule.fragMeter', { n: state.cap.frag.reduce((sum, value) => sum + value, 0) })}</span>
          </div>
          <span className={`badge ${cap.sealed ? 'badge--sea' : 'badge--coral'}`}>
            {cap.sealed ? t('play.sealed') : t('common.draft')}
          </span>
        </div>
        <FragMeter
          frag={cap.frag}
          labels={[t('play.frag1'), t('play.frag2'), t('play.frag3')]}
        />
        <p className="small muted" style={{ margin: 0 }}>
          {cap.sealed ? t('capsule.fragHint') : t('play.needSeal')}
        </p>
      </div>

      <div className="game-grid">
        <Detective />
        <Riddles />
        <Memory />
        <Predictions />
        <Crew />
        <CompassGame />
        <Scramble />
        <Lighthouse />
        <SpotGuess />
        <TicTacToe />
      </div>
    </div>
  )
}

function Detective() {
  const { t, state, award, updateProgress } = useStore()
  const [round, setRound] = useState(0)
  const [game, setGame] = useState(buildDetective)
  const [picked, setPicked] = useState(null)
  const options = useMemo(
    () => [game.count - 2, game.count - 1, game.count, game.count + 1, game.count + 2].filter((n) => n > 0),
    [game]
  )

  const choose = (value) => {
    if (picked !== null) return
    setPicked(value)
    if (value === game.count) {
      award(0)
      updateProgress((prev) => ({ ...prev, det: 1, detScore: (prev.detScore || 0) + 1 }))
    }
  }

  const next = () => {
    setGame(buildDetective())
    setPicked(null)
    setRound((value) => value + 1)
  }

  return (
    <section className="card game-card card--wide">
      <div className="game-card__head">
        <span className="game-icon game-icon--sea"><Fish size={21} /></span>
        <div className="stack-sm" style={{ gap: 3 }}>
          <h3 className="h3 serif">{t('game.detective.title')}</h3>
          <p className="small muted" style={{ margin: 0 }}>{t('game.detective.desc')}</p>
        </div>
        <span className="game-no">01</span>
      </div>

      <div className="between">
        <span className="badge badge--gold">{t('game.count')}</span>
        <div className="game-meta">
          <span>{t('game.score')} <b>{state.prog.detScore || 0}</b></span>
          <span>{t('game.round')} <b>{round + 1}</b></span>
        </div>
      </div>

      <div className="fish-grid" role="img" aria-label={t('game.detectiveAria')} key={round}>
        {game.cells.map((emoji, index) => (
          <span className="sea-cell" key={`${index}-${emoji}`}>{emoji}</span>
        ))}
      </div>

      <div className="row">
        {options.map((value) => (
          <button
            key={value}
            type="button"
            className={`chip ${picked === value ? 'is-on' : ''}`}
            onClick={() => choose(value)}
            disabled={picked !== null}
          >
            {value}
          </button>
        ))}
      </div>

      {picked !== null && (
        <div className="between">
          <span className={`badge ${picked === game.count ? 'badge--sea' : 'badge--coral'}`}>
            {picked === game.count ? t('game.good') : t('game.bad')}
          </span>
          <button type="button" className="btn btn--line btn--sm" onClick={next}>
            <RefreshCw size={14} />
            {t('game.next')}
          </button>
        </div>
      )}
    </section>
  )
}

function Riddles() {
  const { t, state, award, updateProgress } = useStore()
  const solved = state.prog.riddles
  const [index, setIndex] = useState(() => {
    const next = RIDDLES.findIndex((_, i) => !solved.includes(i))
    return next === -1 ? 0 : next
  })
  const [answer, setAnswer] = useState('')
  const [result, setResult] = useState(null)
  const [showHint, setShowHint] = useState(false)
  const riddle = RIDDLES[index]
  const isSolved = solved.includes(index)

  const submit = (event) => {
    event.preventDefault()
    if (result === 'good') return
    const guess = normalizeAnswer(answer)
    if (guess && riddle.a.some((option) => normalizeAnswer(option) === guess)) {
      setResult('good')
      if (!isSolved) {
        updateProgress((prev) => ({
          ...prev,
          riddles: [...new Set([...prev.riddles, index])]
        }))
      }
      award(1)
    } else {
      setResult('bad')
    }
  }

  const next = () => {
    setIndex((value) => (value + 1) % RIDDLES.length)
    setAnswer('')
    setResult(null)
    setShowHint(false)
  }

  return (
    <section className="card game-card">
      <div className="game-card__head">
        <span className="game-icon"><ScrollText size={21} /></span>
        <div className="stack-sm" style={{ gap: 3 }}>
          <h3 className="h3 serif">{t('game.riddles.title')}</h3>
          <p className="small muted" style={{ margin: 0 }}>{t('game.riddles.desc')}</p>
        </div>
        <span className="game-no">02</span>
      </div>
      <div className="between">
        <span className="badge badge--sea">
          {t('game.progress', { done: solved.length, total: RIDDLES.length })}
        </span>
        {isSolved && <span className="badge badge--gold"><Check size={12} />{t('game.good')}</span>}
      </div>
      <p className="riddle-q">{riddle.q[state.lang] || riddle.q.fr}</p>
      {showHint && <p className="riddle-hint">{riddle.h[state.lang] || riddle.h.fr}</p>}
      <form className="answer-row" onSubmit={submit}>
        <input
          className="input"
          value={answer}
          onChange={(event) => {
            setAnswer(event.target.value)
            setResult(null)
          }}
          placeholder={t('game.answer')}
          aria-label={t('game.answer')}
        />
        <button type="submit" className="btn btn--gold btn--sm">{t('game.submit')}</button>
      </form>
      <div className="between">
        <button
          type="button"
          className="btn btn--ghost btn--sm"
          onClick={() => setShowHint((value) => !value)}
        >
          <Lightbulb size={14} />
          {t('game.riddleHint')}
        </button>
        <button type="button" className="btn btn--line btn--sm" onClick={next}>
          {t('game.next')}
          <ArrowRight size={14} />
        </button>
      </div>
      {result && (
        <span className={`badge ${result === 'good' ? 'badge--sea' : 'badge--coral'}`}>
          {result === 'good' ? t('game.good') : t('game.bad')}
        </span>
      )}
    </section>
  )
}

function Memory() {
  const { t, state, award, updateProgress } = useStore()
  const [level, setLevel] = useState('medium')
  const [deck, setDeck] = useState(() => buildDeck(MEMORY_SIZES.medium))
  const [open, setOpen] = useState([])
  const [done, setDone] = useState([])
  const [moves, setMoves] = useState(0)
  const [won, setWon] = useState(false)

  useEffect(() => {
    if (open.length !== 2) return undefined
    const [a, b] = open
    setMoves((value) => value + 1)
    const matched = deck[a] === deck[b]
    const timer = setTimeout(() => {
      if (matched) {
        setDone((list) => [...list, a, b])
        setWon(false)
      }
      setOpen([])
    }, matched ? 380 : 820)
    return () => clearTimeout(timer)
  }, [open, deck])

  useEffect(() => {
    if (!won && deck.length > 0 && done.length === deck.length) {
      setWon(true)
      award(2)
      updateProgress((prev) => ({ ...prev, mem: { size: level, moves } }))
    }
  }, [award, deck.length, done.length, level, moves, updateProgress, won])

  const changeLevel = (next) => {
    setLevel(next)
    setDeck(buildDeck(MEMORY_SIZES[next]))
    setOpen([])
    setDone([])
    setMoves(0)
    setWon(false)
  }

  const flip = (index) => {
    if (open.length >= 2 || open.includes(index) || done.includes(index)) return
    setOpen((list) => [...list, index])
  }

  return (
    <section className="card game-card">
      <div className="game-card__head">
        <span className="game-icon game-icon--sea"><Layers size={21} /></span>
        <div className="stack-sm" style={{ gap: 3 }}>
          <h3 className="h3 serif">{t('game.memory.title')}</h3>
          <p className="small muted" style={{ margin: 0 }}>{t('game.memory.desc')}</p>
        </div>
        <span className="game-no">03</span>
      </div>

      <div className="between">
        <div className="seg">
          {['easy', 'medium', 'hard'].map((size) => (
            <button
              key={size}
              type="button"
              className={level === size ? 'is-on' : ''}
              onClick={() => changeLevel(size)}
            >
              {t(`game.${size}`)}
            </button>
          ))}
        </div>
        <div className="game-meta">
          <span>{t('game.tries')} <b>{moves}</b></span>
        </div>
      </div>

      <div className="mem-grid" style={{ gridTemplateColumns: `repeat(${MEMORY_SIZES[level] === 4 ? 4 : 4}, 1fr)` }}>
        {deck.map((symbol, index) => {
          const isOpen = open.includes(index) || done.includes(index)
          return (
            <button
              key={`${symbol}-${index}`}
              type="button"
              className={`mem-card ${isOpen ? 'is-open' : ''} ${done.includes(index) ? 'is-done' : ''}`}
              onClick={() => flip(index)}
              disabled={isOpen}
              aria-label={t('game.cardAria', { n: index + 1 })}
            >
              {isOpen ? symbol : <span className="mem-card--q">?</span>}
            </button>
          )
        })}
      </div>

      {won && (
        <div className="between">
          <span className="badge badge--sea">
            <Trophy size={12} />
            {t('game.good')} · {moves} {t('game.tries')}
          </span>
          <button type="button" className="btn btn--line btn--sm" onClick={() => changeLevel(level)}>
            <RefreshCw size={14} />
            {t('game.again')}
          </button>
        </div>
      )}
    </section>
  )
}

function Predictions() {
  const { t, state, addPred, toast } = useStore()
  const [author, setAuthor] = useState(state.profile?.name || '')
  const [category, setCategory] = useState(PRED_CATEGORIES[0])
  const [text, setText] = useState('')

  const submit = (event) => {
    event.preventDefault()
    if (!text.trim()) {
      toast(t('error.pred'))
      return
    }
    addPred({
      id: `${Date.now()}`,
      author: author.trim() || state.profile?.name || t('common.guest'),
      cat: category,
      text: text.trim(),
      at: Date.now()
    })
    setText('')
  }

  return (
    <section className="card game-card">
      <div className="game-card__head">
        <span className="game-icon"><Telescope size={21} /></span>
        <div className="stack-sm" style={{ gap: 3 }}>
          <h3 className="h3 serif">{t('game.pred.title')}</h3>
          <p className="small muted" style={{ margin: 0 }}>{t('game.pred.desc')}</p>
        </div>
        <span className="game-no">04</span>
      </div>

      <form className="stack-sm" onSubmit={submit}>
        <div className="grid grid-2">
          <div className="field">
            <label htmlFor="pred-author">{t('game.author')}</label>
            <input
              id="pred-author"
              className="input"
              value={author}
              onChange={(event) => setAuthor(event.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="pred-cat">{t('game.category')}</label>
            <select
              id="pred-cat"
              className="select"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            >
              {PRED_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{t(`cat.${cat}`)}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="field">
          <label htmlFor="pred-text">{t('game.predLabel')}</label>
          <input
            id="pred-text"
            className="input"
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder={t('game.predPh')}
          />
        </div>
        <button type="submit" className="btn btn--gold btn--sm">
          <Plus size={14} />
          {t('game.addPred')}
        </button>
      </form>

      <div className="stack-sm">
        {state.cap.preds.length === 0 && (
          <p className="small muted" style={{ margin: 0 }}>{t('capsule.empty')}</p>
        )}
        {state.cap.preds.slice(-3).reverse().map((pred) => (
          <div className="note" key={pred.id ?? `${pred.author}-${pred.at}`}>
            <div className="note__head">
              <span className="note__author">{pred.author}</span>
              <span className="badge badge--sea">{t(`cat.${pred.cat}`)}</span>
            </div>
            <p>{pred.text}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

function Crew() {
  const { t, state, updateProgress, toast } = useStore()
  const [index, setIndex] = useState(() => Math.floor(Math.random() * CHALLENGES.length))
  const done = state.prog.fam.includes(index)

  const next = () => {
    let value = index
    while (value === index && CHALLENGES.length > 1) {
      value = Math.floor(Math.random() * CHALLENGES.length)
    }
    setIndex(value)
  }

  const complete = () => {
    if (done) return
    updateProgress((prev) => ({
      ...prev,
      fam: [...new Set([...prev.fam, index])]
    }))
    toast(t('game.good'))
  }

  return (
    <section className="card game-card">
      <div className="game-card__head">
        <span className="game-icon game-icon--sea"><Users size={21} /></span>
        <div className="stack-sm" style={{ gap: 3 }}>
          <h3 className="h3 serif">{t('game.crew.title')}</h3>
          <p className="small muted" style={{ margin: 0 }}>{t('game.crew.desc')}</p>
        </div>
        <span className="game-no">05</span>
      </div>

      <div className="card card--quiet">
        <div className="between" style={{ alignItems: 'flex-start' }}>
          <span className="badge badge--gold">{t('misc.step', { n: index + 1 })}</span>
          <CircleHelp size={16} className="faint" />
        </div>
        <p className="serif" style={{ fontStyle: 'italic', fontSize: '1.12rem', margin: '12px 0 0' }}>
          {CHALLENGES[index][state.lang] || CHALLENGES[index].fr}
        </p>
      </div>

      <div className="between">
        <span className="small muted">
          {t('game.progress', { done: state.prog.fam.length, total: CHALLENGES.length })}
        </span>
        <div className="row">
          <button type="button" className="btn btn--ghost btn--sm" onClick={next}>
            <RefreshCw size={14} />
            {t('game.next')}
          </button>
          <button
            type="button"
            className={`btn ${done ? 'btn--line' : 'btn--gold'} btn--sm`}
            onClick={complete}
            disabled={done}
          >
            {done ? <Check size={14} /> : <Sparkles size={14} />}
            {done ? t('game.saved') : t('game.submit')}
          </button>
        </div>
      </div>
    </section>
  )
}

function CompassGame() {
  const { t } = useStore()
  const [target, setTarget] = useState(() => pick(DIRECTIONS))
  const [picked, setPicked] = useState(null)
  const [score, setScore] = useState(0)
  const [round, setRound] = useState(1)

  const choose = (dir) => {
    if (picked) return
    setPicked(dir)
    if (dir.key === target.key) setScore((value) => value + 1)
  }

  const next = () => {
    let dir = pick(DIRECTIONS)
    while (dir.key === target.key) dir = pick(DIRECTIONS)
    setTarget(dir)
    setPicked(null)
    setRound((value) => value + 1)
  }

  return (
    <section className="card game-card">
      <div className="game-card__head">
        <span className="game-icon game-icon--sea"><Compass size={21} /></span>
        <div className="stack-sm" style={{ gap: 3 }}>
          <h3 className="h3 serif">{t('game.compass.title')}</h3>
          <p className="small muted" style={{ margin: 0 }}>{t('game.compass.desc')}</p>
        </div>
        <span className="game-no">06</span>
      </div>

      <div className="between">
        <span className="badge badge--gold">{t('game.compass.ask', { deg: target.deg })}</span>
        <div className="game-meta">
          <span>{t('game.score')} <b>{score}</b></span>
          <span>{t('game.round')} <b>{round}</b></span>
        </div>
      </div>

      <div className="row">
        {DIRECTIONS.map((dir) => (
          <button
            key={dir.key}
            type="button"
            className={`chip ${picked?.key === dir.key ? 'is-on' : ''}`}
            onClick={() => choose(dir)}
            disabled={Boolean(picked)}
          >
            {t(`game.${dir.key}`)}
          </button>
        ))}
      </div>

      {picked && (
        <div className="between">
          <span className={`badge ${picked.key === target.key ? 'badge--sea' : 'badge--coral'}`}>
            {picked.key === target.key
              ? t('game.good')
              : `${t('game.compass.was')} ${t(`game.${target.key}`)}`}
          </span>
          <button type="button" className="btn btn--line btn--sm" onClick={next}>
            <RefreshCw size={14} />
            {t('game.next')}
          </button>
        </div>
      )}
    </section>
  )
}

function Scramble() {
  const { t, state } = useStore()
  const [round, setRound] = useState(() => {
    const spot = pick(SCRAMBLE_SPOTS)
    return { spot, letters: scrambleName(spot.name), number: 1 }
  })
  const [answer, setAnswer] = useState('')
  const [result, setResult] = useState(null)
  const [score, setScore] = useState(0)

  const submit = (event) => {
    event.preventDefault()
    if (result === 'good') return
    if (normalizeAnswer(answer) === normalizeAnswer(round.spot.name)) {
      setResult('good')
      setScore((value) => value + 1)
    } else {
      setResult('bad')
    }
  }

  const next = () => {
    const spot = pick(SCRAMBLE_SPOTS)
    setRound((prev) => ({ spot, letters: scrambleName(spot.name), number: prev.number + 1 }))
    setAnswer('')
    setResult(null)
  }

  return (
    <section className="card game-card">
      <div className="game-card__head">
        <span className="game-icon"><Shuffle size={21} /></span>
        <div className="stack-sm" style={{ gap: 3 }}>
          <h3 className="h3 serif">{t('game.scramble.title')}</h3>
          <p className="small muted" style={{ margin: 0 }}>{t('game.scramble.desc')}</p>
        </div>
        <span className="game-no">07</span>
      </div>

      <div className="between">
        <span className="badge badge--sea">
          {t('game.scramble.clue', {
            place: round.spot.place[state.lang] || round.spot.place.fr,
            country: round.spot.country
          })}
        </span>
        <div className="game-meta">
          <span>{t('game.score')} <b>{score}</b></span>
          <span>{t('game.round')} <b>{round.number}</b></span>
        </div>
      </div>

      <p className="scramble-word">{round.letters}</p>

      <form className="answer-row" onSubmit={submit}>
        <input
          className="input"
          value={answer}
          onChange={(event) => {
            setAnswer(event.target.value)
            setResult(null)
          }}
          placeholder={t('game.answer')}
          aria-label={t('game.answer')}
          disabled={result === 'good'}
        />
        <button type="submit" className="btn btn--gold btn--sm" disabled={result === 'good'}>
          {t('game.submit')}
        </button>
      </form>

      {result && (
        <div className="between">
          <span className={`badge ${result === 'good' ? 'badge--sea' : 'badge--coral'}`}>
            {result === 'good' ? t('game.good') : t('game.scramble.was')}
          </span>
          <button type="button" className="btn btn--line btn--sm" onClick={next}>
            <RefreshCw size={14} />
            {t('game.next')}
          </button>
        </div>
      )}
    </section>
  )
}

function Lighthouse() {
  const { t } = useStore()
  const [target, setTarget] = useState(() => 20 + Math.random() * 60)
  const [hits, setHits] = useState(0)
  const [round, setRound] = useState(1)
  const [running, setRunning] = useState(true)
  const [result, setResult] = useState(null)
  const [beamKey, setBeamKey] = useState(0)
  const trackRef = useRef(null)
  const markerRef = useRef(null)

  const stop = () => {
    if (!running || !trackRef.current || !markerRef.current) return
    const track = trackRef.current.getBoundingClientRect()
    const marker = markerRef.current.getBoundingClientRect()
    const position = ((marker.left + marker.width / 2 - track.left) / track.width) * 100
    const hit = Math.abs(position - target) <= 14
    setRunning(false)
    setResult(hit ? 'good' : 'bad')
    if (hit) setHits((value) => value + 1)
  }

  const next = () => {
    setTarget(20 + Math.random() * 60)
    setResult(null)
    setRunning(true)
    setRound((value) => value + 1)
    setBeamKey((value) => value + 1)
  }

  return (
    <section className="card game-card card--wide">
      <div className="game-card__head">
        <span className="game-icon"><Timer size={21} /></span>
        <div className="stack-sm" style={{ gap: 3 }}>
          <h3 className="h3 serif">{t('game.beam.title')}</h3>
          <p className="small muted" style={{ margin: 0 }}>{t('game.beam.desc')}</p>
        </div>
        <span className="game-no">08</span>
      </div>

      <div className="between">
        <span className="badge badge--gold">{t('game.beam.zone')}</span>
        <div className="game-meta">
          <span>{t('game.score')} <b>{hits}</b></span>
          <span>{t('game.round')} <b>{round}</b></span>
        </div>
      </div>

      <div className="beam-track" ref={trackRef} aria-hidden="true">
        <span className="beam-zone" style={{ left: `${target - 14}%`, width: '28%' }} />
        <span
          key={beamKey}
          ref={markerRef}
          className={`beam-marker ${running ? '' : 'is-paused'}`}
        />
      </div>

      <button
        type="button"
        className="btn btn--gold btn--block"
        onClick={stop}
        disabled={!running}
      >
        <Timer size={15} />
        {t('game.beam.stop')}
      </button>

      {result && (
        <div className="between" role="status">
          <span className={`badge ${result === 'good' ? 'badge--sea' : 'badge--coral'}`}>
            {result === 'good' ? t('game.good') : t('game.beam.missed')}
          </span>
          <button type="button" className="btn btn--line btn--sm" onClick={next}>
            <RefreshCw size={14} />
            {t('game.next')}
          </button>
        </div>
      )}
    </section>
  )
}

function SpotGuess() {
  const { t, state } = useStore()
  const [round, setRound] = useState(buildSpotRound)
  const [roundNo, setRoundNo] = useState(1)
  const [picked, setPicked] = useState(null)
  const [score, setScore] = useState(0)

  const choose = (id) => {
    if (picked) return
    setPicked(id)
    if (id === round.target.id) setScore((value) => value + 1)
  }

  const next = () => {
    setRound(buildSpotRound())
    setRoundNo((value) => value + 1)
    setPicked(null)
  }

  return (
    <section className="card game-card">
      <div className="game-card__head">
        <span className="game-icon game-icon--sea"><MapPin size={21} /></span>
        <div className="stack-sm" style={{ gap: 3 }}>
          <h3 className="h3 serif">{t('game.spot.title')}</h3>
          <p className="small muted" style={{ margin: 0 }}>{t('game.spot.desc')}</p>
        </div>
        <span className="game-no">09</span>
      </div>

      <div className="game-meta">
        <span>{t('game.score')} <b>{score}</b></span>
        <span>{t('game.round')} <b>{roundNo}</b></span>
      </div>

      <div className="card card--quiet stack-sm" style={{ gap: 4 }}>
        <span className="card__label">{t('game.spot.ask')}</span>
        <b>{round.target.place[state.lang] || round.target.place.fr} · {round.target.country}</b>
        <span className="tiny faint">
          {(round.target.season[state.lang] || round.target.season.fr)} · {(round.target.swell[state.lang] || round.target.swell.fr)}
        </span>
      </div>

      <div className="row">
        {round.options.map((spot) => (
          <button
            key={spot.id}
            type="button"
            className={`chip ${picked === spot.id ? 'is-on' : ''}`}
            onClick={() => choose(spot.id)}
            disabled={Boolean(picked)}
          >
            {spot.name}
          </button>
        ))}
      </div>

      {picked && (
        <div className="between">
          <span className={`badge ${picked === round.target.id ? 'badge--sea' : 'badge--coral'}`}>
            {picked === round.target.id ? t('game.good') : `${t('game.spot.was')} ${round.target.name}`}
          </span>
          <button type="button" className="btn btn--line btn--sm" onClick={next}>
            <RefreshCw size={14} />
            {t('game.next')}
          </button>
        </div>
      )}
    </section>
  )
}

function TicTacToe() {
  const { t } = useStore()
  const [game, setGame] = useState(() => ({ board: Array(9).fill(null), turn: 'wave' }))
  const { board, turn } = game
  const winner = tttWinner(board)

  const play = (index) => {
    setGame((prev) => {
      if (prev.board[index] || tttWinner(prev.board)) return prev
      const next = [...prev.board]
      next[index] = prev.turn
      return {
        board: next,
        turn: tttWinner(next) ? prev.turn : prev.turn === 'wave' ? 'anchor' : 'wave'
      }
    })
  }

  const reset = () => setGame({ board: Array(9).fill(null), turn: 'wave' })

  const status = winner === 'wave'
    ? t('game.ttt.waveWin')
    : winner === 'anchor'
      ? t('game.ttt.anchorWin')
      : winner === 'draw'
        ? t('game.ttt.draw')
        : turn === 'wave'
          ? t('game.ttt.waveTurn')
          : t('game.ttt.anchorTurn')

  return (
    <section className="card game-card">
      <div className="game-card__head">
        <span className="game-icon game-icon--sea"><Grid3X3 size={21} /></span>
        <div className="stack-sm" style={{ gap: 3 }}>
          <h3 className="h3 serif">{t('game.ttt.title')}</h3>
          <p className="small muted" style={{ margin: 0 }}>{t('game.ttt.desc')}</p>
        </div>
        <span className="game-no">10</span>
      </div>

      <div className="between">
        <span className={`badge ${winner === 'draw' ? 'badge--gold' : 'badge--sea'}`} role="status">{status}</span>
        <button type="button" className="btn btn--ghost btn--sm" onClick={reset}>
          <RefreshCw size={14} />
          {t('game.again')}
        </button>
      </div>

      <div className="ttt-grid" role="grid" aria-label={t('game.ttt.title')}>
        {board.map((mark, index) => (
          <button
            key={index}
            type="button"
            className={`ttt-cell ${mark ? `is-${mark}` : ''}`}
            onClick={() => play(index)}
            disabled={Boolean(mark) || Boolean(winner)}
            aria-label={t('game.ttt.cell', { n: index + 1 })}
          >
            {mark === 'wave' ? '🌊' : mark === 'anchor' ? '⚓' : ''}
          </button>
        ))}
      </div>
    </section>
  )
}
