import { useEffect, useRef, useState } from 'react'
import { APPS, type SnapZone, type WinState } from './apps'
import ShellWindow from './Window'
import Taskbar from './Taskbar'
import StartMenu from './StartMenu'
import AboutPanel from './AboutPanel'
import BridgePanel from './BridgePanel'

/* taskbar height in px — kept local on purpose; keep in step with #taskbar in styles.css */
const TASKBAR = 48

/* =====================================================================
   AARPOTECH HOUSE SHELL — Windows 11 desktop, revision B.
   The shell the house programs run in, rebuilt on React 18 + TypeScript
   (Vite build): a state-driven window manager with drag, resize,
   edge-snap and focus, BRIDGE wired in over its Library shelves, and the
   radio opening on boot the way a desktop opens on its work.
   ===================================================================== */

export default function App() {
  const [wins, setWins] = useState<WinState[]>([])
  const [focusId, setFocusId] = useState<string | null>(null)
  const [startOpen, setStartOpen] = useState(false)
  const [snapHint, setSnapHint] = useState<SnapZone>(null)
  const zRef = useRef(100)

  /* ---------- window operations ---------- */

  const focus = (id: string) => {
    zRef.current += 1
    const z = zRef.current
    setWins(ws => ws.map(w => (w.id === id ? { ...w, z, min: false } : w)))
    setFocusId(id)
  }

  const topVisible = (ws: WinState[], except?: string) =>
    ws.filter(w => !w.min && w.id !== except).sort((a, b) => b.z - a.z)[0]

  const openApp = (id: string) => {
    setStartOpen(false)
    if (wins.some(w => w.id === id)) { focus(id); return }
    const a = APPS[id]
    if (!a) return
    /* never open narrower than the CSS min-width, or the painted size
       and the state rect disagree */
    const W = Math.max(280, Math.min(860, window.innerWidth - 160))
    const H = Math.min(600, window.innerHeight - TASKBAR - 80)
    zRef.current += 1
    setWins(ws => [...ws, {
      id,
      rect: {
        x: Math.max(0, Math.round((window.innerWidth - W) / 2)),
        y: Math.round(Math.max(14, (window.innerHeight - TASKBAR - H) / 2)),
        w: W,
        h: H
      },
      min: false,
      max: window.innerWidth < 760,
      z: zRef.current
    }])
    setFocusId(id)
  }

  const closeWin = (id: string) => {
    const rest = wins.filter(w => w.id !== id)
    setWins(rest)
    const top = topVisible(rest)
    setFocusId(top ? top.id : null)
  }

  const minimize = (id: string) => {
    setWins(ws => ws.map(w => (w.id === id ? { ...w, min: true } : w)))
    const top = topVisible(wins, id)
    setFocusId(top ? top.id : null)
  }

  const setRect = (id: string, rect: WinState['rect']) =>
    setWins(ws => ws.map(w => (w.id === id ? { ...w, rect } : w)))

  const toggleMax = (id: string) =>
    setWins(ws => ws.map(w => {
      if (w.id !== id) return w
      return w.max
        ? { ...w, max: false, rect: w.preMax ?? w.rect, preMax: undefined }
        : { ...w, max: true, preMax: w.rect }
    }))

  const applySnap = (id: string, zone: SnapZone) => {
    if (!zone) return
    if (zone === 'max') {
      const w = wins.find(x => x.id === id)
      if (w && !w.max) toggleMax(id)
      return
    }
    /* never below the CSS min-width, or the painted window overflows
       its state rect off the screen */
    const W = Math.max(280, Math.round(window.innerWidth / 2))
    const H = Math.max(180, window.innerHeight - TASKBAR)
    setRect(id, { x: zone === 'left' ? 0 : Math.max(0, window.innerWidth - W), y: 0, w: W, h: H })
    focus(id)
  }

  const taskApp = (id: string) => {
    const w = wins.find(x => x.id === id)
    if (w && !w.min && focusId === id) minimize(id)
    else openApp(id)
  }

  /* ---------- boot, keyboard, outside clicks ---------- */

  useEffect(() => {
    const t = setTimeout(() => openApp('cb23'), 150)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setStartOpen(false) }
    const onDown = (e: PointerEvent) => {
      if (!startOpen) return
      const t = e.target as Element | null
      if (t && t.closest && (t.closest('#start') || t.closest('[data-startbtn]'))) return
      setStartOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onDown, true)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onDown, true)
    }
  }, [startOpen])

  /* ---------- render ---------- */

  return (
    <>
      <div id="wall" aria-hidden="true">
        <i className="blob b1" /><i className="blob b2" />
        <span className="plate">
          AARPOTECH House Shell<br />designed by Roger 2.0 &middot; Dec 29, 2026
        </span>
      </div>

      <div id="deskIcons">
        {['cb23', 'essence', 'bridge'].map(id => {
          const a = APPS[id]
          return (
            <button key={id} className="dicon" onClick={() => openApp(id)}>
              <span className="tileIcon" style={{ background: a.color }}>{a.tile}</span>
              <span>{a.name}</span>
            </button>
          )
        })}
      </div>

      <div id="winlayer">
        {snapHint && <div id="snapPreview" data-zone={snapHint} />}
        {wins.map(w => {
          const a = APPS[w.id]
          if (!a) return null
          return (
            <ShellWindow
              key={w.id}
              win={w}
              app={a}
              focused={focusId === w.id}
              onFocus={() => focus(w.id)}
              onClose={() => closeWin(w.id)}
              onMinimize={() => minimize(w.id)}
              onToggleMax={() => toggleMax(w.id)}
              onRect={r => setRect(w.id, r)}
              onSnapHint={setSnapHint}
              onSnapApply={zone => applySnap(w.id, zone)}
            >
              {a.panel ? <AboutPanel /> : a.bot ? <BridgePanel /> : <iframe src={a.src} title={a.name} />}
            </ShellWindow>
          )
        })}
      </div>

      <StartMenu open={startOpen} onOpenApp={openApp} onRestart={() => window.location.reload()} />

      <Taskbar
        wins={wins}
        focusId={focusId}
        startOpen={startOpen}
        onToggleStart={() => setStartOpen(o => !o)}
        onApp={taskApp}
      />
    </>
  )
}
