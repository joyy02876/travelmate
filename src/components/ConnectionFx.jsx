import React, { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { useStore } from '../state/Store'
import { EVENTS } from '../lib/content'

const GLYPHS = ['≈', '~', '·', '∙', '∼', '⌁']

function TunnelCanvas({ step }) {
  const ref = useRef(null)
  const stepRef = useRef(step)
  stepRef.current = step

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return undefined
    const ctx = canvas.getContext('2d')
    if (!ctx) return undefined

    const dpr = Math.min(window.devicePixelRatio || 1, 1.75)
    let w = 0
    let h = 0

    const resize = () => {
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = Math.floor(w * dpr)
      canvas.height = Math.floor(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()

    const rings = Array.from({ length: 22 }, (_, i) => ({
      z: 0.7 + i * 1.25,
      rot: Math.random() * Math.PI * 2,
      tw: 0.08 + Math.random() * 0.22,
      chars: Array.from(
        { length: 34 },
        () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
      )
    }))

    let speed = 9
    let last = performance.now()
    const start = last
    let raf = 0

    const frame = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const elapsed = (now - start) / 1000
      const target = stepRef.current >= 6 ? 30 : 10
      speed += (target - speed) * Math.min(1, dt * 2.4)

      ctx.fillStyle = 'rgba(3, 7, 13, 0.34)'
      ctx.fillRect(0, 0, w, h)

      const cx = w / 2 + Math.sin(elapsed * 0.4) * w * 0.035
      const cy = h * 0.47 + Math.cos(elapsed * 0.33) * h * 0.03
      const scale = Math.max(w, h) * 0.54

      for (const ring of rings) {
        ring.z -= speed * dt
        ring.rot += ring.tw * dt
        if (ring.z < 0.6) {
          ring.z += 27.5
          ring.chars = ring.chars.map(
            () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
          )
        }
      }
      rings.sort((a, b) => b.z - a.z)

      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'

      for (const ring of rings) {
        const rad = scale / ring.z
        if (rad > scale * 3.2) continue
        const alpha =
          Math.max(0, 1 - ring.z / 28) * Math.min(1, ring.z * 0.75) * 0.9
        if (alpha < 0.015) continue
        const fontSize = Math.max(3, Math.min(26, rad * 0.14))
        const driftX = Math.sin(elapsed * 0.35 + ring.z * 0.14) * w * 0.045 * (ring.z / 28)
        const driftY = Math.cos(elapsed * 0.31 + ring.z * 0.11) * h * 0.035 * (ring.z / 28)
        const count = ring.chars.length
        ctx.font = `${fontSize.toFixed(1)}px ui-monospace, "SFMono-Regular", Menlo, monospace`

        for (let i = 0; i < count; i += 1) {
          const angle = ring.rot + (i / count) * Math.PI * 2
          const x = cx + driftX + Math.cos(angle) * rad
          const y = cy + driftY + Math.sin(angle) * rad
          if (x < -40 || x > w + 40 || y < -40 || y > h + 40) continue
          ctx.save()
          ctx.translate(x, y)
          ctx.rotate(angle + Math.PI / 2)
          ctx.fillStyle =
            i % 5 === 0
              ? `rgba(242, 221, 170, ${alpha})`
              : `rgba(111, 214, 196, ${alpha * 0.7})`
          ctx.fillText(ring.chars[i], 0, 0)
          ctx.restore()
        }
      }

      const glow = ctx.createRadialGradient(
        cx,
        cy,
        0,
        cx,
        cy,
        Math.min(w, h) * 0.26
      )
      glow.addColorStop(0, 'rgba(242, 221, 170, 0.16)')
      glow.addColorStop(0.45, 'rgba(47, 169, 184, 0.06)')
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = glow
      ctx.fillRect(0, 0, w, h)

      raf = window.requestAnimationFrame(frame)
    }

    raf = window.requestAnimationFrame(frame)
    window.addEventListener('resize', resize)
    return () => {
      window.cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return <canvas ref={ref} aria-hidden="true" />
}

const CRACKS = [
  'M50 52 L38 40 L30 43 L18 28 L14 18',
  'M50 52 L63 39 L74 42 L88 24',
  'M50 52 L41 67 L33 71 L22 87',
  'M50 52 L62 68 L70 76 L84 90',
  'M38 40 L41 27 L34 14',
  'M63 39 L58 23 L67 11',
  'M33 71 L44 82',
  'M70 76 L72 92'
]

export default function ConnectionFx() {
  const { step, state } = useStore()

  if (typeof window === 'undefined') return null
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return null
  if (step < 2) return null

  const event = step > 0 ? EVENTS[step - 1] : null
  const copy = event ? event[state.lang] || event.fr : null
  const inTunnel = step >= 3 && step <= 5

  return createPortal(
    <>
      {step === 2 && (
        <svg
          className="cracks"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {CRACKS.map((d, index) => (
            <path
              key={d}
              d={d}
              pathLength="1"
              style={{ animationDelay: `${0.15 + index * 0.13}s` }}
            />
          ))}
        </svg>
      )}

      {inTunnel && (
        <div className="tunnel" aria-hidden="true">
          <TunnelCanvas step={step} />
        </div>
      )}

      {step === 3 && <div className="tflash" key="flash" aria-hidden="true" />}
      {step === 6 && <div className="tlight" key="light" aria-hidden="true" />}

      {inTunnel && copy && (
        <div
          className="caption"
          key={`caption-${step}`}
          role="status"
          aria-live="polite"
        >
          <span className="caption__step">0{step}</span>
          <span className="caption__title">{copy.title}</span>
          <span className="caption__msg">{copy.msg}</span>
        </div>
      )}
    </>,
    document.body
  )
}
