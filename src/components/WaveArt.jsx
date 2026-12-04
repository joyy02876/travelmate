import React, { useId } from 'react'

export default function WaveArt({ colors = ['#0a2a3a', '#2f8fa0', '#8fe3d5'], className = '' }) {
  const raw = useId()
  const id = raw.replace(/[:]/g, '')
  const [deep, mid, light] = colors
  return (
    <svg
      viewBox="0 0 400 200"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={`sky-${id}`} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor={deep} />
          <stop offset="1" stopColor={mid} />
        </linearGradient>
        <linearGradient id={`sea-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={mid} stopOpacity="0.95" />
          <stop offset="1" stopColor={deep} />
        </linearGradient>
        <radialGradient id={`sun-${id}`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={light} stopOpacity="0.95" />
          <stop offset="1" stopColor={light} stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="400" height="200" fill={`url(#sky-${id})`} />
      <circle cx="308" cy="58" r="52" fill={`url(#sun-${id})`} />
      <circle cx="308" cy="58" r="17" fill={light} opacity="0.85" />

      <path d="M0 116 Q 48 96 96 114 T 196 112 T 300 114 T 400 108 V200 H0 Z" fill={`url(#sea-${id})`} opacity="0.75" />
      <path d="M0 136 Q 54 118 110 134 T 220 133 T 330 136 T 400 130 V200 H0 Z" fill={deep} opacity="0.85" />
      <path
        d="M0 158 Q 60 140 120 154 T 240 154 T 360 152 T 400 154"
        stroke={light}
        strokeOpacity="0.45"
        strokeWidth="1.4"
        fill="none"
      />
      <path
        d="M0 174 Q 50 162 105 172 T 215 172 T 325 171 T 400 173"
        stroke={light}
        strokeOpacity="0.22"
        strokeWidth="1"
        fill="none"
      />
      <path d="M0 116 Q 48 96 96 114" stroke={light} strokeOpacity="0.5" strokeWidth="1.2" fill="none" />
    </svg>
  )
}
