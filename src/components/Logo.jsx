import React, { useId } from 'react'
import { Link } from 'react-router-dom'

export function Mark({ size = 38 }) {
  const id = useId().replace(/[:]/g, '')
  return (
    <span className="brand__mark" style={{ width: size, height: size }} aria-hidden="true">
      <svg width={size * 0.6} height={size * 0.6} viewBox="0 0 24 24" fill="none">
        <defs>
          <linearGradient id={`mark-${id}`} x1="2" y1="6" x2="22" y2="18" gradientUnits="userSpaceOnUse">
            <stop stopColor="#f4e3bb" />
            <stop offset="0.55" stopColor="#d9b878" />
            <stop offset="1" stopColor="#6fd6c4" />
          </linearGradient>
        </defs>
        <path
          d="M2 8.5c2.4-2.6 4.6-2.6 7 0s4.6 2.6 7 0 4.6-2.6 7 0"
          stroke={`url(#mark-${id})`}
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <path
          d="M2 14c2.4-2.6 4.6-2.6 7 0s4.6 2.6 7 0 4.6-2.6 7 0"
          stroke={`url(#mark-${id})`}
          strokeWidth="1.9"
          strokeLinecap="round"
          opacity="0.75"
        />
        <circle cx="18.5" cy="6.5" r="1.4" fill="#f2ddaa" />
      </svg>
    </span>
  )
}

export default function Logo({ to = '/', onClick, label = true }) {
  const content = (
    <>
      <Mark />
      {label && (
        <span className="brand__word">
          <strong>TRAVELMATE</strong>
          <span>BEYOND THE SIGNAL</span>
        </span>
      )}
    </>
  )
  if (!to) return <span className="brand">{content}</span>
  return (
    <Link className="brand" to={to} onClick={onClick} aria-label="TRAVELMATE — accueil">
      {content}
    </Link>
  )
}
