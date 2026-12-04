const encoder = new TextEncoder()

function toBase64(bytes) {
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary)
}

function fromBase64(value) {
  const binary = atob(value)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i)
  return bytes
}

export function isValidPin(pin) {
  return /^\d{4,6}$/.test(pin)
}

export function canHash() {
  return Boolean(globalThis.crypto?.subtle)
}

export function createSalt() {
  const bytes = new Uint8Array(16)
  crypto.getRandomValues(bytes)
  return toBase64(bytes)
}

export async function hashPin(pin, saltB64) {
  if (!canHash()) throw new Error('secure-context')
  const salt = fromBase64(saltB64)
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(pin),
    'PBKDF2',
    false,
    ['deriveBits']
  )
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: 150000, hash: 'SHA-256' },
    keyMaterial,
    256
  )
  return toBase64(new Uint8Array(bits))
}

export async function makePinRecord(pin) {
  const salt = createSalt()
  const hash = await hashPin(pin, salt)
  return { salt, hash }
}

export async function verifyPin(pin, record) {
  if (!record?.salt || !record?.hash) return true
  if (!isValidPin(pin)) return false
  try {
    const hash = await hashPin(pin, record.salt)
    return hash === record.hash
  } catch {
    return false
  }
}

export async function sha256Short(value) {
  if (!canHash()) return String(value).slice(0, 8)
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(value))
  return [...new Uint8Array(digest)]
    .slice(0, 4)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}
