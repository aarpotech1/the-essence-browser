import { useEffect, useRef, useState } from 'react'
import { APPS, HOUSE } from './apps'

/* The Start menu: search, Pinned grid, the House list, restart on the
   footer. Escape and an outside click close it (handled in App). */

type Props = {
  open: boolean
  onOpenApp: (id: string) => void
  onRestart: () => void
}

export default function StartMenu({ open, onOpenApp, onRestart }: Props) {
  const [q, setQ] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) {
      setQ('')
      inputRef.current?.focus()
    }
  }, [open])

  const needle = q.trim().toLowerCase()
  const match = (s: string) => !needle || s.toLowerCase().includes(needle)
  const pinned = Object.values(APPS).filter(a => match(a.name))
  const house = HOUSE.filter(h => match(h.name))

  return (
    <div id="start" className={open ? '' : 'hidden'} role="dialog" aria-label="Start">
      <input
        ref={inputRef}
        type="search"
        placeholder="Search apps"
        aria-label="Search apps"
        autoComplete="off"
        value={q}
        onChange={e => setQ(e.target.value)}
      />
      <div className="startSec">Pinned</div>
      <div className="startGrid">
        {pinned.map(a => (
          <button key={a.id} className="tile" onClick={() => onOpenApp(a.id)}>
            <span className="tileIcon" style={{ background: a.color }}>{a.tile}</span>
            <span className="tileName">{a.name}</span>
          </button>
        ))}
      </div>
      <div className="startSec">House</div>
      <div className="startList">
        {house.map(h =>
          h.href ? (
            <a key={h.name} className="srow" href={h.href} target="_blank" rel="noopener">
              <span className="tileIcon" style={{ background: h.color }}>{h.tile}</span>
              <span>{h.name}<small>{h.sub}</small></span>
            </a>
          ) : (
            <button key={h.name} className="srow" onClick={() => h.app && onOpenApp(h.app)}>
              {h.app && <span className="tileIcon" style={{ background: APPS[h.app].color }}>{APPS[h.app].tile}</span>}
              <span>{h.name}<small>{h.sub}</small></span>
            </button>
          )
        )}
      </div>
      <div className="startFoot">
        <div className="who"><span className="avatar">R</span><span>Captain Rick</span></div>
        <button className="pbtn" title="Restart shell" aria-label="Restart shell" onClick={onRestart}>&#9211;</button>
      </div>
    </div>
  )
}
