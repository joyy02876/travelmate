import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react'
import { clearState, loadState, saveState, storageEstimate } from '../lib/db'
import { makePinRecord, verifyPin } from '../lib/auth'
import { translate, LANGS } from '../lib/i18n'
import { EVENT_TIMES, EVENTS, defaultJourney } from '../lib/content'

export const EMPTY_CAPSULE = {
  name: '',
  items: [],
  preds: [],
  sealed: false,
  sealedAt: null,
  opened: false,
  frag: [0, 0, 0]
}

const EMPTY_PROG = { det: 0, detScore: 0, riddles: [], mem: {}, fam: [] }

export function capsuleNameFor(name, lang) {
  if (!name) return lang === 'en' ? 'Open-sea capsule' : 'Capsule du large'
  return lang === 'en' ? `${name}’s capsule` : `Capsule de ${name}`
}

function freshCapsule(name, lang) {
  return { ...EMPTY_CAPSULE, frag: [0, 0, 0], name: capsuleNameFor(name, lang) }
}

export function makeDefaultState(lang = 'fr') {
  return {
    v: 2,
    profile: null,
    signedIn: false,
    lang,
    theme: 'night',
    j: null,
    cap: freshCapsule('', lang),
    ended: false,
    hist: [],
    prog: { ...EMPTY_PROG, riddles: [], mem: {}, fam: [] },
    surf: { pins: [] }
  }
}

function normaliseFrag(frag) {
  const list = Array.isArray(frag) ? frag : []
  return [0, 1, 2].map((i) => (list[i] ? 1 : 0))
}

function hydrate(loaded) {
  const base = makeDefaultState(loaded?.lang === 'en' ? 'en' : 'fr')
  if (!loaded || typeof loaded !== 'object') return base
  return {
    ...base,
    ...loaded,
    profile: loaded.profile && typeof loaded.profile === 'object' ? loaded.profile : null,
    signedIn: Boolean(loaded.signedIn && loaded.profile),
    lang: LANGS.includes(loaded.lang) ? loaded.lang : 'fr',
    theme: loaded.theme === 'day' ? 'day' : 'night',
    j: loaded.j && typeof loaded.j === 'object' ? loaded.j : null,
    cap: {
      ...EMPTY_CAPSULE,
      ...(loaded.cap || {}),
      items: Array.isArray(loaded.cap?.items) ? loaded.cap.items : [],
      preds: Array.isArray(loaded.cap?.preds) ? loaded.cap.preds : [],
      frag: normaliseFrag(loaded.cap?.frag)
    },
    hist: Array.isArray(loaded.hist) ? loaded.hist : [],
    prog: {
      ...EMPTY_PROG,
      ...(loaded.prog || {}),
      riddles: Array.isArray(loaded.prog?.riddles) ? loaded.prog.riddles : [],
      mem: loaded.prog?.mem && typeof loaded.prog.mem === 'object' ? loaded.prog.mem : {},
      fam: Array.isArray(loaded.prog?.fam) ? loaded.prog.fam : []
    },
    surf: { pins: Array.isArray(loaded.surf?.pins) ? loaded.surf.pins : [] }
  }
}

function archiveWith(state) {
  if (!state.j) return state.hist
  const record = { id: state.j.id, j: state.j, cap: state.cap, ended: Date.now() }
  return state.hist.some((h) => h.id === record.id)
    ? state.hist.map((h) => (h.id === record.id ? record : h))
    : [record, ...state.hist]
}

const StoreContext = createContext(null)

export function StoreProvider({ children }) {
  const [state, setState] = useState(() => makeDefaultState())
  const [hydrated, setHydrated] = useState(false)
  const [step, setStep] = useState(0)
  const [gamesMode, setGamesMode] = useState(false)
  const [simOffline, setSimOffline] = useState(false)
  const [online, setOnline] = useState(() => (typeof navigator === 'undefined' ? true : navigator.onLine))
  const [msg, setMsg] = useState('')
  const [simRun, setSimRun] = useState(0)
  const [installEvent, setInstallEvent] = useState(null)

  const toastTimer = useRef(null)
  const stateRef = useRef(state)
  const stepRef = useRef(step)
  const onlineRef = useRef(online)
  const simRef = useRef(simOffline)
  const wasOfflineRef = useRef(false)
  const bootedOfflineRef = useRef(typeof navigator !== 'undefined' && !navigator.onLine)

  stateRef.current = state
  stepRef.current = step
  onlineRef.current = online
  simRef.current = simOffline

  const toast = useCallback((message) => {
    if (!message) return
    setMsg(message)
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setMsg(''), 4200)
  }, [])

  const update = useCallback((updater) => {
    setState((prev) => (typeof updater === 'function' ? updater(prev) : { ...prev, ...updater }))
  }, [])

  const t = useCallback((key, vars) => translate(stateRef.current.lang, key, vars), [])
  const tLang = useCallback((lang, key, vars) => translate(lang, key, vars), [])

  const setLang = useCallback((lang) => {
    if (!LANGS.includes(lang)) return
    setState((prev) => (prev.lang === lang ? prev : { ...prev, lang }))
    document.documentElement.lang = lang
  }, [])

  const setTheme = useCallback((theme) => {
    if (!['night', 'day'].includes(theme)) return
    setState((prev) => (prev.theme === theme ? prev : { ...prev, theme }))
  }, [])

  useEffect(() => {
    let active = true
    loadState()
      .then((loaded) => {
        if (!active) return
        setState(hydrate(loaded))
        setStep(0)
        setHydrated(true)
      })
      .catch(() => {
        if (!active) return
        setHydrated(true)
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!hydrated) return undefined
    const id = setTimeout(() => {
      saveState(state).catch(() => {})
    }, 260)
    return () => clearTimeout(id)
  }, [state, hydrated])

  useEffect(() => {
    document.documentElement.lang = state.lang
  }, [state.lang])

  useEffect(() => {
    document.documentElement.dataset.theme = state.theme
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', state.theme === 'day' ? '#f4eee2' : '#050b14')
  }, [state.theme])

  useEffect(() => {
    const root = document.documentElement
    if (step >= EVENTS.length && !gamesMode) root.dataset.crossing = 'true'
    else delete root.dataset.crossing
    return () => {
      delete root.dataset.crossing
    }
  }, [step, gamesMode])

  useEffect(() => {
    const goOnline = () => setOnline(true)
    const goOffline = () => setOnline(false)
    window.addEventListener('online', goOnline)
    window.addEventListener('offline', goOffline)
    return () => {
      window.removeEventListener('online', goOnline)
      window.removeEventListener('offline', goOffline)
    }
  }, [])

  useEffect(() => {
    const handler = (event) => {
      event.preventDefault()
      setInstallEvent(event)
    }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  const offlineNow = !online || simOffline

  useEffect(() => {
    if (!hydrated) return undefined
    const timers = []
    const lang = () => stateRef.current.lang

    if (!offlineNow) {
      bootedOfflineRef.current = false
      if (wasOfflineRef.current) {
        wasOfflineRef.current = false
        if (stepRef.current > 0) setStep(0)
        if (stateRef.current.signedIn) toast(tLang(lang(), 'toast.online'))
      }
      if (gamesMode) setGamesMode(false)
      return undefined
    }

    const signedIn = stateRef.current.signedIn
    const journey = stateRef.current.j
    const ended = stateRef.current.ended
    if (!signedIn || !journey || ended) {
      wasOfflineRef.current = false
      return undefined
    }
    if (gamesMode) return undefined

    // Opening the app already offline should not replay the tunnel and redirect away from deep links.
    if (bootedOfflineRef.current) {
      wasOfflineRef.current = true
      return undefined
    }

    if (!wasOfflineRef.current) {
      wasOfflineRef.current = true
      toast(tLang(lang(), simRef.current ? 'toast.simOn' : 'toast.offline'))
    }

    EVENT_TIMES.forEach((ms, index) => {
      timers.push(
        setTimeout(() => {
          const target = index + 1
          if (target <= stepRef.current) return
          setStep(target)
          const event = EVENTS[index]
          const copy = event[stateRef.current.lang] || event.fr
          if (target < EVENTS.length) toast(copy.msg)
        }, ms)
      )
    })

    return () => timers.forEach((id) => clearTimeout(id))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [offlineNow, simRun, hydrated, state.j?.id, state.ended, state.signedIn, gamesMode, toast, tLang])

  useEffect(() => {
    if (!hydrated || !offlineNow || gamesMode) return undefined
    if (step < EVENTS.length) return undefined
    const id = setTimeout(() => {
      setGamesMode(true)
      window.location.hash = '#/play'
      toast(tLang(stateRef.current.lang, 'toast.games'))
    }, 1800)
    return () => clearTimeout(id)
  }, [hydrated, offlineNow, gamesMode, step, toast, tLang])

  useEffect(() => () => clearTimeout(toastTimer.current), [])

  const checkIn = useCallback(
    async ({ name, homePort, level, emblem, pin, guest = false }) => {
      let pinRecord = null
      if (pin) pinRecord = await makePinRecord(pin)
      const cleanName = name.trim()
      const profile = {
        name: cleanName,
        homePort: homePort.trim(),
        level,
        emblem,
        guest,
        pin: pinRecord,
        createdAt: Date.now()
      }
      const journey = defaultJourney(stateRef.current.lang)
      update((prev) => ({
        ...prev,
        profile,
        signedIn: true,
        j: journey,
        cap: freshCapsule(cleanName, prev.lang),
        ended: false,
        hist: prev.hist
      }))
      setStep(0)
      setGamesMode(false)
      toast(t('toast.welcome', { name: cleanName }))
      return profile
    },
    [t, toast, update]
  )

  const createGuest = useCallback(async () => {
    const lang = stateRef.current.lang
    const name = lang === 'en' ? 'Guest traveller' : 'Voyageur invité'
    const homePort = lang === 'en' ? 'Anywhere' : 'Partout'
    const profile = {
      name,
      homePort,
      level: 'deckhand',
      emblem: 'wave',
      guest: true,
      pin: null,
      createdAt: Date.now()
    }
    update((prev) => ({
      ...prev,
      profile,
      signedIn: true,
      j: defaultJourney(prev.lang),
      cap: freshCapsule(name, prev.lang),
      ended: false
    }))
    setStep(0)
    setGamesMode(false)
    toast(t('toast.guest'))
    return profile
  }, [t, toast, update])

  const resume = useCallback(
    async (pin) => {
      const profile = stateRef.current.profile
      if (!profile) return false
      if (profile.pin) {
        const ok = await verifyPin(pin || '', profile.pin)
        if (!ok) {
          toast(t('error.pinWrong'))
          return false
        }
      }
      update((prev) => ({ ...prev, signedIn: true }))
      toast(t('toast.welcome', { name: profile.name }))
      return true
    },
    [t, toast, update]
  )

  const signOut = useCallback(
    (options = {}) => {
      update((prev) => ({ ...prev, signedIn: false }))
      setStep(0)
      setGamesMode(false)
      setSimOffline(false)
      toast(options.silent ? '' : t(options.locked ? 'account.lockedToast' : 'account.signedOutToast'))
    },
    [t, toast, update]
  )

  const updateProfile = useCallback(
    async ({ name, homePort, level, emblem, pin, removePin }) => {
      const current = stateRef.current.profile
      if (!current) return
      let pinRecord = current.pin || null
      let pinChange = 'none'
      if (removePin) {
        pinRecord = null
        pinChange = 'removed'
      } else if (pin) {
        pinRecord = await makePinRecord(pin)
        pinChange = 'set'
      }
      update((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          name: name.trim() || prev.profile.name,
          homePort: homePort.trim() || prev.profile.homePort,
          level: level || prev.profile.level,
          emblem: emblem || prev.profile.emblem,
          guest: false,
          pin: pinRecord
        }
      }))
      toast(t(pinChange === 'set' ? 'account.pinSetToast' : pinChange === 'removed' ? 'account.pinRemovedToast' : 'toast.profile'))
    },
    [t, toast, update]
  )

  const saveJourney = useCallback(
    (data) => {
      const prevJourney = stateRef.current.j
      const isNew = !prevJourney || prevJourney.id !== data.id
      update((prev) => {
        if (isNew) {
          return {
            ...prev,
            j: data,
            ended: false,
            cap: freshCapsule(prev.profile?.name, prev.lang)
          }
        }
        return { ...prev, j: data }
      })
      setStep(0)
      setGamesMode(false)
      toast(t(isNew ? 'journey.created' : 'journey.updated'))
    },
    [t, toast, update]
  )

  const resetJourney = useCallback(() => {
    const lang = stateRef.current.lang
    const next = defaultJourney(lang)
    update((prev) => ({
      ...prev,
      j: next,
      ended: false,
      cap: freshCapsule(prev.profile?.name, prev.lang)
    }))
    setStep(0)
    setGamesMode(false)
    toast(t('journey.created'))
  }, [t, toast, update])

  const endJourney = useCallback(() => {
    update((prev) => {
      if (!prev.j) return prev
      const next = { ...prev, ended: true }
      return { ...next, hist: archiveWith(next) }
    })
    toast(t('journey.endedToast'))
  }, [t, toast, update])

  const addItem = useCallback(
    (item) => {
      update((prev) => ({
        ...prev,
        cap: { ...prev.cap, items: [...prev.cap.items, item] }
      }))
    },
    [update]
  )

  const addPred = useCallback(
    (pred) => {
      update((prev) => ({
        ...prev,
        cap: { ...prev.cap, preds: [...prev.cap.preds, pred] }
      }))
      toast(t('toast.predAdded'))
    },
    [t, toast, update]
  )

  const sealCapsule = useCallback(
    (name) => {
      const cap = stateRef.current.cap
      if (!cap.items.length) {
        toast(t('error.emptyCapsule'))
        return false
      }
      update((prev) => ({
        ...prev,
        cap: {
          ...prev.cap,
          name: (name || prev.cap.name || capsuleNameFor(prev.profile?.name, prev.lang)).trim(),
          sealed: true,
          sealedAt: Date.now()
        }
      }))
      toast(t('capsule.sealToast'))
      return true
    },
    [t, toast, update]
  )

  const openCapsule = useCallback(() => {
    const current = stateRef.current
    const frag = current.cap.frag.reduce((sum, v) => sum + v, 0)
    if (!current.ended || frag < 3) return false
    update((prev) => {
      const next = { ...prev, cap: { ...prev.cap, opened: true } }
      return { ...next, hist: archiveWith(next) }
    })
    toast(t('capsule.openedToast'))
    return true
  }, [t, toast, update])

  const importCapsule = useCallback(
    (data) => {
      if (!data || !Array.isArray(data.items)) {
        toast(t('error.badfile'))
        return false
      }
      update((prev) => ({
        ...prev,
        cap: {
          ...EMPTY_CAPSULE,
          ...data,
          items: data.items,
          preds: Array.isArray(data.preds) ? data.preds : [],
          frag: normaliseFrag(data.frag)
        }
      }))
      toast(t('toast.imported'))
      return true
    },
    [t, toast, update]
  )

  const award = useCallback(
    (index) => {
      const cap = stateRef.current.cap
      if (!cap.sealed) {
        toast(t('toast.needSeal'))
        return false
      }
      if (cap.frag[index]) return true
      update((prev) => ({
        ...prev,
        cap: {
          ...prev.cap,
          frag: prev.cap.frag.map((value, i) => (i === index ? 1 : value))
        }
      }))
      toast(t('toast.fragment'))
      return true
    },
    [t, toast, update]
  )

  const updateProgress = useCallback(
    (updater) => {
      update((prev) => ({ ...prev, prog: updater(prev.prog) }))
    },
    [update]
  )

  const togglePin = useCallback(
    (spotId) => {
      const pinned = stateRef.current.surf.pins.includes(spotId)
      update((prev) => ({
        ...prev,
        surf: {
          ...prev.surf,
          pins: pinned
            ? prev.surf.pins.filter((id) => id !== spotId)
            : [...prev.surf.pins, spotId]
        }
      }))
      toast(t(pinned ? 'surf.unpinToast' : 'surf.pinToast'))
      return !pinned
    },
    [t, toast, update]
  )

  const advance = useCallback(() => {
    if (!offlineRef.current) return
    const target = Math.min(EVENTS.length, stepRef.current + 1)
    if (target <= stepRef.current) return
    setStep(target)
    const event = EVENTS[target - 1]
    if (event && target < EVENTS.length) {
      toast((event[stateRef.current.lang] || event.fr).msg)
    }
  }, [toast])

  const restartSimulation = useCallback(() => {
    setStep(0)
    setGamesMode(false)
    setSimRun((value) => value + 1)
  }, [])

  const toggleSimulation = useCallback(() => {
    setSimOffline((value) => !value)
  }, [])

  const resetAll = useCallback(async () => {
    await clearState()
    setState(makeDefaultState(stateRef.current.lang))
    setStep(0)
    setGamesMode(false)
    setSimOffline(false)
    setRunSafe()
    toast(t('toast.reset'))
    return true
  }, [t, toast])

  // keep a stable no-op local function to avoid state races after a wipe
  function setRunSafe() {
    setSimRun((value) => value + 1)
  }

  const install = useCallback(async () => {
    if (!installEvent) return false
    installEvent.prompt()
    try {
      await installEvent.userChoice
    } catch {
      /* user dismissed */
    }
    setInstallEvent(null)
    return true
  }, [installEvent])

  const signalMode = !online ? 'offline' : simOffline ? 'sim' : step >= 1 ? 'unstable' : 'online'
  const fragments = state.cap.frag.reduce((sum, v) => sum + v, 0)
  const value = useMemo(
    () => ({
      state,
      ready: hydrated,
      step,
      gamesMode,
      online,
      simOffline,
      offline: offlineNow,
      signalMode,
      fragments,
      msg,
      toast,
      t,
      tLang,
      setLang,
      setTheme,
      checkIn,
      createGuest,
      resume,
      signOut,
      updateProfile,
      saveJourney,
      resetJourney,
      endJourney,
      addItem,
      addPred,
      sealCapsule,
      openCapsule,
      importCapsule,
      award,
      updateProgress,
      togglePin,
      advance,
      restartSimulation,
      toggleSimulation,
      resetAll,
      install,
      canInstall: Boolean(installEvent),
      storageEstimate
    }),
    [
      state,
      hydrated,
      step,
      gamesMode,
      online,
      simOffline,
      offlineNow,
      signalMode,
      fragments,
      msg,
      toast,
      t,
      tLang,
      setLang,
      setTheme,
      checkIn,
      createGuest,
      resume,
      signOut,
      updateProfile,
      saveJourney,
      resetJourney,
      endJourney,
      addItem,
      addPred,
      sealCapsule,
      openCapsule,
      importCapsule,
      award,
      updateProgress,
      togglePin,
      advance,
      restartSimulation,
      toggleSimulation,
      resetAll,
      install,
      installEvent
    ]
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside StoreProvider')
  return ctx
}
