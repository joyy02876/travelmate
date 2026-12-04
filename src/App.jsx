import React, { useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { StoreProvider, useStore } from './state/Store'
import Shell from './components/Shell'
import ConnectionFx from './components/ConnectionFx'
import Toast from './components/Toast'
import { Mark } from './components/Logo'
import CheckIn from './pages/CheckIn'
import Home from './pages/Home'
import Journey from './pages/Journey'
import Play from './pages/Play'
import Capsule from './pages/Capsule'
import Surf from './pages/Surf'
import History from './pages/History'
import Account from './pages/Account'

function Splash() {
  return (
    <div className="splash">
      <div className="splash__mark">
        <Mark size={38} />
      </div>
      <p>Beyond the signal</p>
    </div>
  )
}

function Gate() {
  const { ready, state } = useStore()
  const location = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])

  if (!ready) return <Splash />
  if (!state.signedIn) return <CheckIn />

  return (
    <Shell>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/journey" element={<Journey />} />
        <Route path="/play" element={<Play />} />
        <Route path="/capsule" element={<Capsule />} />
        <Route path="/surf" element={<Surf />} />
        <Route path="/history" element={<History />} />
        <Route path="/history/:id" element={<History />} />
        <Route path="/account" element={<Account />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Shell>
  )
}

export default function App() {
  return (
    <StoreProvider>
      <ConnectionFx />
      <Gate />
      <Toast />
    </StoreProvider>
  )
}
