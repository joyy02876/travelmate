# TRAVELMATE — Beyond the signal

An offline-first travel companion PWA. The premise: your journey does not stop when the network does. Check in with a local boarding pass, lose the signal into a three-stage tunnel transition, land straight in ten onboard games, and seal your memories in a capsule that only reopens when the crossing is over.

Built as a single-page React app with no backend, no account, and no analytics. Everything lives in your browser.

**Live:** https://joyy02876.github.io/travelmate/ — deployed from `main` by GitHub Pages Actions.

## The experience

- **Midnight Yacht Club design** — deep navy, champagne gold and sea-glass teal, Fraunces display serif with Manrope UI type, phone-first layout with a five-tab bar.
- **Offline-first check-in** — choose a name, home port, onboard rank and emblem. Optionally protect the pass with a 4–6 digit PIN hashed locally with PBKDF2-SHA256 (WebCrypto). Returning passengers unlock the same pass; nothing is uploaded.
- **Signal loss simulation** — one tap cuts the simulated signal. Three timed events run over ~6 seconds: unstable connection, shaking sea with gold cracks, then the tunnel entrance with a canvas tunnel of drifting glyphs and a channel flash. Two seconds later the app switches to the offline games. A real network loss triggers the same sequence; opening the app already offline keeps your current page instead of replaying it.
- **Ten onboard games** — Ocean Detective (count the fish), travel riddles, memory reef (three difficulties), destination predictions, crew challenges, compass bearings, spot scramble, lighthouse timing, surf-spot guessing, and tide tic-tac-toe. The games page states the offline payoff up front: ten games, no network, no account, no server.
- **Sealed capsule** — write notes, predictions and drawings, then seal the capsule. Three fragments are earned in the observation, riddle and memory games. Once the crossing ends and all three fragments are collected, the capsule opens and the journey is archived.
- **Surf log** — ten curated spots with level, season, swell and travel notes; pin favourites and turn any spot into a destination prediction. Fully consultable offline.
- **Journey journal** — archived crossings with their capsules, notes and predictions; export any capsule or the full local backup as JSON.
- **Installable PWA** — service worker precaches the app shell, fonts, icons and offline page. After the first visit the app reloads with the network disabled. Day/night themes included.

## Stack

Vite 8 · React 19 · React Router 7 (HashRouter) · vite-plugin-pwa / Workbox · lucide-react · self-hosted Fraunces + Manrope variable fonts · IndexedDB with a localStorage fallback.

## Run locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production bundle in dist/
npm run preview  # serve the production build
npm run lint
```

Open the app, sign a pass, then go to **Traversée** and tap **Couper le signal**. The tunnel plays, then the app lands on **Jeux** automatically with a visible ten-game offline banner. Use **Avancer d'une escale** to step through it manually; reaching the tunnel also opens the games. To test real offline behaviour, run `npm run preview`, load the app once, then switch the browser to offline and reload.

## Deploy

### Netlify

`netlify.toml` is included (`npm run build`, publish `dist`, security headers, long-lived asset caching). Import the repository in Netlify and deploy; no environment variables are needed.

### GitHub Pages / any static host

The build uses relative asset paths (`base: './'`) and hash routing, so `dist/` can be served from a subpath such as `https://<user>.github.io/travelmate/` without rewrite rules. Publish the contents of `dist/` with GitHub Actions, `gh-pages`, or any static hosting provider.

## Data and privacy

- State is stored in IndexedDB (`travelmate-navy`) with a localStorage fallback; saves are debounced.
- The PIN is stored only as a salted PBKDF2-SHA256 hash. It never leaves the device and there is no recovery server — a forgotten code requires wiping the pass.
- Capsules and backups are exported as local JSON files only.
- No third-party scripts, no tracking, no remote API calls.

## Structure

```
src/
  components/   Shell, BoardingPass, SignalSheet, ConnectionFx, SpotCard, UI primitives
  pages/        CheckIn, Home, Journey, Play, Capsule, Surf, History, Account
  state/        Store (persistence, auth, journey timeline, games, capsule)
  lib/          content, i18n (FR/EN), IndexedDB, PIN hashing
public/         icons, offline.html
```

## Notes

- The signal simulation and the real `online`/`offline` events share the same state machine; reconnecting resets the sequence to 0/3.
- `prefers-reduced-motion` disables the tunnel, cracks, flash, light and shake while keeping all functional feedback.
