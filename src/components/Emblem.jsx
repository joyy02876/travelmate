import React from 'react'
import { Waves, Anchor, Sun, Shell as ShellIcon } from 'lucide-react'

const ICONS = { wave: Waves, anchor: Anchor, sun: Sun, shell: ShellIcon }

export default function EmblemIcon({ name = 'wave', size = 18 }) {
  const Icon = ICONS[name] || Waves
  return <Icon size={size} aria-hidden="true" />
}
