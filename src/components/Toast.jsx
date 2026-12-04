import React from 'react'
import { useStore } from '../state/Store'

export default function Toast() {
  const { msg } = useStore()
  if (!msg) return null
  return (
    <div className="toast" role="status" aria-live="polite" key={msg}>
      {msg}
    </div>
  )
}
