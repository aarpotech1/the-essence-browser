import type { CSSProperties, PointerEvent as RPointerEvent, ReactNode } from 'react'
import { TASKBAR, type AppDef, type Rect, type SnapZone, type WinState } from './apps'

/* One program window: Windows 11 chrome, drag by the title bar, resize
   from every edge and corner, snap zones shown while dragging. */

type Props = {
  win: WinState
  app: AppDef
  focused: boolean
  children: ReactNode
  onFocus: () => void
  onClose: () => void
  onMinimize: () => void
  onToggleMax: () => void
  onRect: (r: Rect) => void
  onSnapHint: (z: SnapZone) => void
  onSnapApply: (z: SnapZone) => void
}

const MINW = 280
const MINH = 180
const HANDLES = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw']

function zoneAt(ev: PointerEvent): SnapZone {
  if (ev.clientY <= 8) return 'max'
  if (ev.clientX <= 8) return 'left'
  if (ev.clientX >= window.innerWidth - 8) return 'right'
  return null
}

export default function ShellWindow({
  win, app, focused, children, onFocus, onClose, onMinimize, onToggleMax, onRect, onSnapHint, onSnapApply
}: Props) {
  const startDrag = (e: RPointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('.wbtn')) return
    if (win.max) return
    const bar = e.currentTarget
    try { bar.setPointerCapture(e.pointerId) } catch { /* synthetic events have no pointer to capture */ }
    const r = win.rect
    const ox = e.clientX - r.x
    const oy = e.clientY - r.y
    const move = (ev: PointerEvent) => {
      /* keep the whole window inside the viewport (a phone has no room
         to fish a half-off-screen window back by its title bar) */
      const x = Math.max(0, Math.min(window.innerWidth - r.w, ev.clientX - ox))
      const y = Math.max(0, Math.min(window.innerHeight - TASKBAR - r.h, ev.clientY - oy))
      onRect({ x, y, w: r.w, h: r.h })
      onSnapHint(zoneAt(ev))
    }
    const up = (ev: PointerEvent) => {
      bar.removeEventListener('pointermove', move)
      bar.removeEventListener('pointerup', up)
      onSnapApply(zoneAt(ev))
      onSnapHint(null)
    }
    bar.addEventListener('pointermove', move)
    bar.addEventListener('pointerup', up)
  }

  const startResize = (dir: string) => (e: RPointerEvent<HTMLDivElement>) => {
    e.stopPropagation()
    const h = e.currentTarget
    try { h.setPointerCapture(e.pointerId) } catch { /* synthetic events have no pointer to capture */ }
    const r = win.rect
    const sx = e.clientX
    const sy = e.clientY
    const move = (ev: PointerEvent) => {
      const dx = ev.clientX - sx
      const dy = ev.clientY - sy
      let { x, y, w } = r
      let hh = r.h
      if (dir.includes('e')) w = Math.max(MINW, r.w + dx)
      if (dir.includes('s')) hh = Math.max(MINH, r.h + dy)
      if (dir.includes('w')) { w = Math.max(MINW, r.w - dx); x = r.x + (r.w - w) }
      if (dir.includes('n')) { hh = Math.max(MINH, r.h - dy); y = r.y + (r.h - hh) }
      x = Math.max(0, x)
      y = Math.max(0, y)
      onRect({ x, y, w, h: hh })
    }
    const up = () => {
      h.removeEventListener('pointermove', move)
      h.removeEventListener('pointerup', up)
    }
    h.addEventListener('pointermove', move)
    h.addEventListener('pointerup', up)
  }

  const style: CSSProperties = win.max
    ? { zIndex: win.z }
    : { left: win.rect.x, top: win.rect.y, width: win.rect.w, height: win.rect.h, zIndex: win.z }

  return (
    <div
      className={'win' + (win.max ? ' max' : '') + (win.min ? ' min' : '') + (focused ? ' focused' : '')}
      style={style}
      role="dialog"
      aria-label={app.name}
      onPointerDown={onFocus}
    >
      <div className="titlebar" onPointerDown={startDrag}>
        <span className="wicon" style={{ background: app.color }}>{app.tile}</span>
        <span className="wtitle">{app.name}</span>
        <div className="wbuttons">
          <button className="wbtn" aria-label="Minimize" onPointerDown={e => e.stopPropagation()} onClick={onMinimize}><i className="i-min" /></button>
          <button className="wbtn" aria-label="Maximize" onPointerDown={e => e.stopPropagation()} onClick={onToggleMax}><i className="i-max" /></button>
          <button className="wbtn close" aria-label="Close" onPointerDown={e => e.stopPropagation()} onClick={onClose}><i className="i-close" /></button>
        </div>
      </div>
      <div className="wbody">{children}</div>
      {!win.max && HANDLES.map(d => (
        <div key={d} className={'rsize r' + d} onPointerDown={startResize(d)} />
      ))}
    </div>
  )
}
