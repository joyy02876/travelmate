const DB_NAME = 'travelmate-navy'
const DB_VERSION = 1
const STORE = 'kv'
const KEY = 'state'
const FALLBACK_KEY = 'tm-state-v2'

let dbPromise = null

function openDB() {
  if (dbPromise) return dbPromise
  dbPromise = new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) {
      reject(new Error('IndexedDB unavailable'))
      return
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION)
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORE)) {
        request.result.createObjectStore(STORE)
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
  return dbPromise
}

export async function loadState() {
  try {
    const db = await openDB()
    const value = await new Promise((resolve) => {
      const req = db.transaction(STORE, 'readonly').objectStore(STORE).get(KEY)
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => resolve(undefined)
    })
    if (value) return value
  } catch {
    /* fall through to localStorage */
  }
  try {
    const raw = localStorage.getItem(FALLBACK_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export async function saveState(state) {
  try {
    const db = await openDB()
    await new Promise((resolve) => {
      const tx = db.transaction(STORE, 'readwrite')
      tx.objectStore(STORE).put(state, KEY)
      tx.oncomplete = () => resolve()
      tx.onerror = () => resolve()
      tx.onabort = () => resolve()
    })
  } catch {
    /* fall through to localStorage */
  }
  try {
    localStorage.setItem(FALLBACK_KEY, JSON.stringify(state))
  } catch {
    /* storage may be full or blocked */
  }
}

export async function clearState() {
  try {
    const db = await openDB()
    await new Promise((resolve) => {
      const tx = db.transaction(STORE, 'readwrite')
      tx.objectStore(STORE).delete(KEY)
      tx.oncomplete = () => resolve()
      tx.onerror = () => resolve()
    })
  } catch {
    /* ignore */
  }
  try {
    localStorage.removeItem(FALLBACK_KEY)
    localStorage.removeItem('tm-lang')
    localStorage.removeItem('tm-theme')
  } catch {
    /* ignore */
  }
}

export async function storageEstimate() {
  try {
    if (!navigator.storage?.estimate) return null
    return await navigator.storage.estimate()
  } catch {
    return null
  }
}
