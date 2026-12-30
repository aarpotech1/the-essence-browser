import { useEffect, useState } from 'react'
import { APPS, type WinState } from './apps'

/* The Windows 11 taskbar: Start at the left of the centered group, a
   button per running program with the running underline, clock right. */

type Props = {
  wins: WinState[]
  focusId: string | null
  startOpen: boolean
  onToggleStart: () => void
  onApp: (id: string) => void
}

export default function Taskbar({ wins, focusId, startOpen, onToggleStart, onApp }: Props) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 10000)
    return () => clearInterval(t)
  }, [])
  const time = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
  const date = now.toLocaleDateString([], { month: 'numeric', day: 'numeric', year: 'numeric' })

  const running = Object.keys(APPS).filter(id => wins.some(w => w.id === id))

  return (
    <div id="taskbar">
      <div className="tbCenter">
        <button className={'tbBtn' + (startOpen ? ' on' : '')} data-startbtn aria-label="Start" onClick={onToggleStart}>
          <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
            <rect x="2" y="2" width="9" height="9" rx="1" />
            <rect x="13" y="2" width="9" height="9" rx="1" />
            <rect x="2" y="13" width="9" height="9" rx="1" />
            <rect x="13" y="13" width="9" height="9" rx="1" />
          </svg>
        </button>
        {running.map(id => {
          const a = APPS[id]
          const active = focusId === id && !wins.find(w => w.id === id)?.min
          return (
            <button key={id} className={'tbBtn run' + (active ? ' on' : '')} aria-label={a.name} onClick={() => onApp(id)}>
              <span className="tileIcon" style={{ background: a.color }}>{a.tile}</span>
            </button>
          )
        })}
      </div>
      <div className="tbRight">
        <div className="clock"><div>{time}</div><div>{date}</div></div>
      </div>
    </div>
  )
}
