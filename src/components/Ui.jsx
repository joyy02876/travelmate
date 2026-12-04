import React, { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { X, ArrowRight } from 'lucide-react'
import { useStore } from '../state/Store'

export function Sheet({ open, onClose, title, subtitle, children, footer, className = '' }) {
  const { t } = useStore()
  const titleId = useId()
  const panelRef = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    const onKey = (event) => {
      if (event.key === 'Escape') onClose?.()
    }
    document.addEventListener('keydown', onKey)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const timer = setTimeout(() => {
      const target = panelRef.current?.querySelector('.icon-btn, button, input, select, textarea, [href]')
      target?.focus?.()
    }, 60)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previous
      clearTimeout(timer)
    }
  }, [open, onClose])

  if (!open) return null

  return createPortal(
    <div className="sheet">
      <div className="sheet__scrim" onClick={onClose} aria-hidden="true" />
      <div
        className={`sheet__panel ${className}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        ref={panelRef}
      >
        <div className="sheet__grip" aria-hidden="true" />
        <div className="sheet__head">
          <div>
            {subtitle && <div className="card__label">{subtitle}</div>}
            <h2 className="sheet__title" id={titleId}>{title}</h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label={t('common.close')}>
            <X size={18} />
          </button>
        </div>
        <div className="sheet__body">{children}</div>
        {footer}
      </div>
    </div>,
    document.body
  )
}

export function Confirm({ open, title, body, confirmLabel, onConfirm, onCancel, danger = true }) {
  const { t } = useStore()
  return (
    <Sheet open={open} onClose={onCancel} title={title}>
      <p className="muted" style={{ marginTop: 0 }}>{body}</p>
      <div className="row" style={{ justifyContent: 'flex-end', marginTop: 4 }}>
        <button type="button" className="btn btn--ghost" onClick={onCancel}>
          {t('common.cancel')}
        </button>
        <button
          type="button"
          className={`btn ${danger ? 'btn--danger' : 'btn--gold'}`}
          onClick={onConfirm}
        >
          {confirmLabel || t('common.reset')}
        </button>
      </div>
    </Sheet>
  )
}

export function PageHead({ eyebrow, title, sub, actions }) {
  return (
    <header className="page-head" style={{ marginBottom: 'clamp(18px, 3vw, 28px)' }}>
      <div className="between">
        <div className="stack-sm" style={{ maxWidth: '48rem' }}>
          {eyebrow && <span className="eyebrow">{eyebrow}</span>}
          <h1 className="h2">{title}</h1>
          {sub && <p className="lede" style={{ margin: 0 }}>{sub}</p>}
        </div>
        {actions && <div className="row">{actions}</div>}
      </div>
    </header>
  )
}

export function SectionHead({ eyebrow, title, sub, action }) {
  return (
    <div className="section__head">
      <div className="stack-sm">
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h2 className="h2">{title}</h2>
        {sub && <p>{sub}</p>}
      </div>
      {action && <div className="row">{action}</div>}
    </div>
  )
}

export function EmptyState({ icon, title, children, action }) {
  return (
    <div className="empty card card--quiet">
      {icon && <div className="empty__icon">{icon}</div>}
      <h3>{title}</h3>
      {children && <p>{children}</p>}
      {action}
    </div>
  )
}

export function FragMeter({ frag, labels }) {
  return (
    <div className="fragment-meter" aria-label={`${frag.filter(Boolean).length} / 3`}>
      {labels.map((label, index) => (
        <span className={`frag ${frag[index] ? 'is-on' : ''}`} key={label}>
          <span aria-hidden="true">{frag[index] ? '◆' : '◇'}</span>
          {label}
        </span>
      ))}
    </div>
  )
}

export function ArrowLink({ to, children, className = '' }) {
  return (
    <a className={`spot__cta ${className}`} href={to}>
      {children}
      <ArrowRight size={13} />
    </a>
  )
}

export function initials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return '·'
  return parts
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
}

export function Toggle({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={`switch ${checked ? 'is-on' : ''}`}
      onClick={() => onChange(!checked)}
    >
      <span className="switch__knob" />
    </button>
  )
}
