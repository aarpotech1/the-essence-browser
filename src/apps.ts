/* AARPOTECH House Shell — app registry and shared types. */

export const TASKBAR = 48

export type AppDef = {
  id: string
  name: string
  tile: string
  color: string
  desc: string
  src?: string
  panel?: boolean
  bot?: boolean
}

export const APPS: Record<string, AppDef> = {
  cb23: {
    id: 'cb23', name: 'CB-23 Radio', tile: 'CB', color: '#c2571e',
    desc: '27 MHz Class D, 23 channels, with the signal scanner',
    src: 'apps/cb-23-radio.html'
  },
  essence: {
    id: 'essence', name: 'Essence Browser', tile: 'Es', color: '#2b6cd4',
    desc: 'the house front door, one file, no trackers',
    src: 'the-essence-browser.html'
  },
  bridge: {
    id: 'bridge', name: 'BRIDGE', tile: 'B', color: '#0e7c66', bot: true,
    desc: 'Roger 2.0 — the house AI, answers with provenance'
  },
  about: {
    id: 'about', name: 'About', tile: 'i', color: '#5a5a66', panel: true,
    desc: 'this shell and its programs'
  }
}

export type HouseRow = {
  app?: string
  href?: string
  name: string
  sub: string
  tile?: string
  color?: string
}

export const HOUSE: HouseRow[] = [
  { app: 'cb23', name: 'CB-23 Radio', sub: '27 MHz Class D transceiver' },
  { app: 'essence', name: 'Essence Browser', sub: 'the house front door' },
  { app: 'bridge', name: 'BRIDGE', sub: 'the house AI — designs this shell' },
  { app: 'about', name: 'About', sub: 'shell notes' },
  { href: 'https://github.com/aarpotech1', name: 'AARPOTECH on GitHub', sub: 'every house program', tile: 'GH', color: '#24292f' }
]

/* ---------- window manager types ---------- */

export type Rect = { x: number; y: number; w: number; h: number }
export type SnapZone = 'max' | 'left' | 'right' | null
export type WinState = {
  id: string
  rect: Rect
  min: boolean
  max: boolean
  z: number
  preMax?: Rect
}

