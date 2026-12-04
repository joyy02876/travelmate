import React, { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Check,
  Download,
  Eraser,
  Hourglass,
  Lock,
  PackageOpen,
  PenLine,
  Plus,
  Stamp,
  Upload
} from 'lucide-react'
import { FragMeter, PageHead } from '../components/Ui'
import { useStore } from '../state/Store'

function formatDate(value, lang) {
  if (!value) return '—'
  return new Date(value).toLocaleDateString(lang === 'en' ? 'en-GB' : 'fr-FR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  })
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

function DrawingPad({ onChange }) {
  const { t } = useStore()
  const canvasRef = useRef(null)
  const drawingRef = useRef(false)
  const ctxRef = useRef(null)

  const setup = () => {
    const canvas = canvasRef.current
    if (!canvas || ctxRef.current) return
    canvas.width = 640
    canvas.height = 320
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.lineWidth = 3.5
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.strokeStyle = '#d9b878'
    ctxRef.current = ctx
  }

  const point = (event) => {
    const canvas = canvasRef.current
    const rect = canvas.getBoundingClientRect()
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height
    }
  }

  const start = (event) => {
    setup()
    const ctx = ctxRef.current
    if (!ctx) return
    drawingRef.current = true
    canvasRef.current.setPointerCapture?.(event.pointerId)
    const { x, y } = point(event)
    ctx.beginPath()
    ctx.moveTo(x, y)
  }

  const move = (event) => {
    if (!drawingRef.current) return
    const ctx = ctxRef.current
    if (!ctx) return
    const { x, y } = point(event)
    ctx.lineTo(x, y)
    ctx.stroke()
  }

  const end = (event) => {
    if (!drawingRef.current) return
    drawingRef.current = false
    canvasRef.current.releasePointerCapture?.(event.pointerId)
    onChange(canvasRef.current.toDataURL('image/png'))
  }

  const clear = () => {
    setup()
    const canvas = canvasRef.current
    ctxRef.current?.clearRect(0, 0, canvas.width, canvas.height)
    onChange('')
  }

  return (
    <div className="field">
      <span className="field__label">{t('capsule.draw')}</span>
      <div className="canvas-wrap">
        <canvas
          ref={canvasRef}
          onPointerDown={start}
          onPointerMove={move}
          onPointerUp={end}
          onPointerLeave={end}
          onPointerCancel={end}
          aria-label={t('capsule.draw')}
        />
        <span className="canvas-hint">{t('capsule.drawing')}</span>
      </div>
      <button type="button" className="btn btn--ghost btn--sm" onClick={clear}>
        <Eraser size={14} />
        {t('capsule.clear')}
      </button>
    </div>
  )
}

export default function Capsule() {
  const {
    t,
    state,
    addItem,
    sealCapsule,
    openCapsule,
    importCapsule,
    toast
  } = useStore()
  const { cap, lang, ended, profile } = state
  const [name, setName] = useState(cap.name || '')
  const [author, setAuthor] = useState(profile?.name || '')
  const [message, setMessage] = useState('')
  const [pred, setPred] = useState('')
  const [drawing, setDrawing] = useState('')
  const [padKey, setPadKey] = useState(0)
  const [error, setError] = useState('')
  const fileRef = useRef(null)
  const fragCount = cap.frag.reduce((sum, value) => sum + value, 0)
  const canOpen = ended && fragCount >= 3

  const add = () => {
    setError('')
    if (!author.trim()) {
      setError(t('capsule.requiredAuthor'))
      return
    }
    if (!message.trim() && !drawing) {
      setError(t('error.emptyCapsule'))
      return
    }
    addItem({
      id: `${Date.now()}`,
      author: author.trim(),
      msg: message.trim(),
      pred: pred.trim(),
      drawing,
      at: Date.now()
    })
    setMessage('')
    setPred('')
    setDrawing('')
    setPadKey((value) => value + 1)
  }

  const seal = () => {
    const ok = sealCapsule(name || cap.name)
    if (ok) setError('')
  }

  const exportCapsule = () => {
    downloadJson(`travelmate-capsule-${Date.now()}.json`, cap)
    toast(t('capsule.exported'))
  }

  const onImport = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    try {
      const parsed = JSON.parse(await file.text())
      importCapsule(parsed.cap || parsed)
    } catch {
      toast(t('capsule.badfile'))
    }
    event.target.value = ''
  }

  const itemList = (list) => (
    <div className="stack-sm">
      {list.map((item) => (
        <article className="note" key={item.id}>
          <div className="note__head">
            <span className="note__author">{item.author}</span>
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
      ))}
    </div>
  )

  return (
    <div className="stack-lg">
      <PageHead
        eyebrow={t('nav.capsule')}
        title={t('capsule.title')}
        sub={t('capsule.sub')}
        actions={
          <>
            <button type="button" className="btn btn--line btn--sm" onClick={exportCapsule}>
              <Download size={14} />
              {t('capsule.export')}
            </button>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => fileRef.current?.click()}>
              <Upload size={14} />
              {t('capsule.import')}
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              hidden
              onChange={onImport}
            />
          </>
        }
      />

      <div className="capsule-grid">
        <div className="stack">
          {!cap.sealed ? (
            <>
              <section className="card">
                <div className="between" style={{ marginBottom: 12 }}>
                  <div>
                    <span className="card__label">{t('capsule.compose')}</span>
                    <h2 className="h3 serif" style={{ margin: '4px 0 0' }}>{t('capsule.items')}</h2>
                  </div>
                  <span className="badge badge--gold">{cap.items.length}</span>
                </div>

                <div className="field">
                  <label htmlFor="cap-name">{t('capsule.name')}</label>
                  <input
                    id="cap-name"
                    className="input"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder={t('capsule.namePh')}
                  />
                </div>

                <div className="divider" style={{ margin: '16px 0' }} />

                <div className="field">
                  <label htmlFor="cap-author">{t('capsule.author')}</label>
                  <input
                    id="cap-author"
                    className="input"
                    value={author}
                    onChange={(event) => setAuthor(event.target.value)}
                  />
                </div>
                <div className="field" style={{ marginTop: 12 }}>
                  <label htmlFor="cap-msg">{t('capsule.msg')}</label>
                  <textarea
                    id="cap-msg"
                    className="textarea"
                    rows="4"
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    placeholder={t('capsule.msgPh')}
                  />
                </div>
                <div className="field" style={{ marginTop: 12 }}>
                  <label htmlFor="cap-pred">{t('capsule.pred')}</label>
                  <input
                    id="cap-pred"
                    className="input"
                    value={pred}
                    onChange={(event) => setPred(event.target.value)}
                    placeholder={t('capsule.predPh')}
                  />
                </div>
                <div style={{ marginTop: 12 }} key={padKey}>
                  <DrawingPad onChange={setDrawing} />
                </div>

                {error && <div className="offline-note" style={{ marginTop: 12 }} role="alert">{error}</div>}

                <div className="row" style={{ marginTop: 14, justifyContent: 'space-between' }}>
                  <span className="tiny faint">{t('capsule.stored')}</span>
                  <button type="button" className="btn btn--gold" onClick={add}>
                    <Plus size={16} />
                    {t('capsule.add')}
                  </button>
                </div>
              </section>

              <section className="card">
                <div className="between">
                  <span className="card__label">{t('capsule.items')}</span>
                  <span className="badge">{cap.items.length}</span>
                </div>
                {cap.items.length ? (
                  <div style={{ marginTop: 12 }}>{itemList([...cap.items].reverse())}</div>
                ) : (
                  <p className="small muted" style={{ margin: '10px 0 0' }}>{t('capsule.empty')}</p>
                )}
              </section>
            </>
          ) : (
            <>
              <div className="card seal-card">
                <div className="wax" aria-hidden="true"><Stamp size={30} /></div>
                <span className="seal-card__meta">{cap.opened ? t('capsule.openedLabel') : t('capsule.sealed')}</span>
                <div className="seal-card__name">{cap.name}</div>
                <span className="seal-card__meta">{t('capsule.since', { date: formatDate(cap.sealedAt, lang) })}</span>
                <div className="row" style={{ justifyContent: 'center' }}>
                  <span className="badge badge--gold">
                    <Hourglass size={12} />
                    {cap.items.length} {t(cap.items.length === 1 ? 'capsule.item' : 'capsule.items')}
                  </span>
                  <span className="badge">
                    <Lock size={12} />
                    {cap.opened ? t('common.open') : t('common.sealed')}
                  </span>
                </div>
                <FragMeter
                  frag={cap.frag}
                  labels={[t('play.frag1'), t('play.frag2'), t('play.frag3')]}
                />
                <p className="small muted" style={{ margin: 0, maxWidth: '40ch' }}>
                  {cap.opened
                    ? t('capsule.openedToast')
                    : ended
                      ? t('capsule.lockedFrag', { n: fragCount })
                      : t('capsule.locked')}
                </p>
                <div className="row" style={{ justifyContent: 'center' }}>
                  {cap.opened ? (
                    <Link to="/history" className="btn btn--line">
                      {t('nav.history')}
                      <ArrowRight size={14} />
                    </Link>
                  ) : (
                    <button
                      type="button"
                      className="btn btn--gold"
                      onClick={openCapsule}
                      disabled={!canOpen}
                    >
                      <PackageOpen size={16} />
                      {t('capsule.open')}
                    </button>
                  )}
                  {!ended && (
                    <Link to="/journey" className="btn btn--line">
                      {t('journey.end')}
                      <ArrowRight size={14} />
                    </Link>
                  )}
                </div>
              </div>

              {cap.opened && (
                <section className="card">
                  <span className="card__label">{t('capsule.items')}</span>
                  <div style={{ marginTop: 12 }}>{itemList([...cap.items].reverse())}</div>
                </section>
              )}
            </>
          )}
        </div>

        <aside className="stack">
          <section className="card">
            <div className="between">
              <span className="card__label">{t('play.meter')}</span>
              <span className="badge badge--gold">{fragCount} / 3</span>
            </div>
            <div style={{ marginTop: 12 }}>
              <FragMeter
                frag={cap.frag}
                labels={[t('play.frag1'), t('play.frag2'), t('play.frag3')]}
              />
            </div>
            <p className="small muted" style={{ margin: '10px 0 0' }}>{t('capsule.fragHint')}</p>
            {!cap.sealed ? (
              <button type="button" className="btn btn--gold btn--block" style={{ marginTop: 14 }} onClick={seal}>
                <Stamp size={16} />
                {t('capsule.seal')}
              </button>
            ) : (
              <Link to="/play" className="btn btn--line btn--block" style={{ marginTop: 14 }}>
                <PenLine size={16} />
                {t('nav.play')}
              </Link>
            )}
          </section>

          <section className="card">
            <div className="between">
              <span className="card__label">{t('capsule.preds')}</span>
              <span className="badge">{cap.preds.length}</span>
            </div>
            {cap.preds.length ? (
              <div className="stack-sm" style={{ marginTop: 12 }}>
                {[...cap.preds].reverse().slice(0, 6).map((entry) => (
                  <div className="note" key={entry.id}>
                    <div className="note__head">
                      <span className="note__author">{entry.author}</span>
                      <span className="badge badge--sea">{t(`cat.${entry.cat}`)}</span>
                    </div>
                    <p>{entry.text}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="small muted" style={{ margin: '10px 0 0' }}>{t('capsule.empty')}</p>
            )}
          </section>

          <section className="card card--quiet">
            <div className="row" style={{ gap: 8 }}>
              <Check size={15} className="gold" />
              <span className="small muted">{t('capsule.stored')}</span>
            </div>
          </section>
        </aside>
      </div>
    </div>
  )
}
