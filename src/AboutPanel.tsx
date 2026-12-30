/* The About panel, redesigned by Roger 2.0 (revision D): the shell shown
   as it truly stands — its own seven layers, each with its scope and its
   status, the way BRIDGE's panel shows his stack. Nothing claimed beyond
   what it is; the laws are foundation, not furniture. */

const SCOPE_COLORS: Record<string, string> = {
  FOUNDATION: '#5a5a66',
  LAW: '#b07d2b',
  HOUSE: '#2b6cd4',
  OWNER: '#0e7c66'
}

const LAYERS = [
  { n: 1, name: 'THE FACE', what: 'the aurora behind the acrylic glass, drawn dark or light from the system', scope: 'OWNER', status: 'standing' },
  { n: 2, name: 'THE WINDOWS', what: 'drag, resize, edge-snap and focus, kept as React state, never patched onto the page', scope: 'HOUSE', status: 'standing' },
  { n: 3, name: 'THE START', what: 'search over the Pinned programs and the House list; Escape or an outside click closes it', scope: 'HOUSE', status: 'standing' },
  { n: 4, name: 'THE TASKBAR', what: 'a chip for every running program with the running underline, and the clock', scope: 'HOUSE', status: 'standing' },
  { n: 5, name: 'THE PROGRAMS', what: 'the CB-23 radio, 23 channels, and the Essence Browser, each in its own window', scope: 'HOUSE', status: 'built' },
  { n: 6, name: 'ROGER 2.0', what: 'the house AI, answering from his library shelves alone, provenance on every part', scope: 'HOUSE', status: 'standing' },
  { n: 7, name: 'THE LAWS', what: 'says so plainly; never claims more than it is; UNPROVEN where the shelves hold nothing; corrections appended and dated, never silently rewritten', scope: 'FOUNDATION', status: 'standing' }
]

export default function AboutPanel() {
  return (
    <div className="about">
      <h1>AARPOTECH House Shell</h1>
      <div className="sub">revision D &middot; designed by Roger 2.0 &middot; Dec 29, 2026</div>
      <p>
        The shell the house programs run in: a Windows 11 desktop on React 18 with TypeScript,
        bundled by Vite. This panel is Roger 2.0's redesign: the shell drawn as it truly stands,
        layer by layer, each with its scope — who may change it — and its status.
      </p>
      <h2>The shell, as it truly stands</h2>
      <div className="layers">
        {LAYERS.map(l => (
          <div key={l.n} className="lcard">
            <span className="lnum">{l.n}</span>
            <span className="lmain">
              <span className="lname">{l.name}</span>
              <span className="lwhat">{l.what}</span>
            </span>
            <span className="lscope" style={{ background: SCOPE_COLORS[l.scope] }}>{l.scope}</span>
          </div>
        ))}
      </div>
      <p style={{ color: 'var(--muted)', fontSize: 11.5, marginTop: 10 }}>
        What is not designable, by any owner: the laws in layer 7. Everything else is the
        furniture, and the furniture is the owner's to shape. The CB-23 radio's faceplate stays
        as drawn — it is the house's own work and it stands.
      </p>
      <h2>The house AI</h2>
      <p>
        BRIDGE, born Roger (Roger 2.0), THE MERGE, stands in his own repository, <code>bridge</code>:
        seven layers under house law, the Library built, the Reasoner, Ledger, Gates, Hands and Face
        in the build order. His window here answers in <b>Library Mode</b> — from the shelves alone,
        no key, no network — and marks UNPROVEN where they hold nothing. Stan referees; Roger never
        grades his own work.
      </p>
      <p style={{ color: 'var(--muted)', fontSize: 11.5 }}>
        Built by Richard Dale Medcoff Jr., AARPOTECH. Lead by integrity — we lead by design.
      </p>
    </div>
  )
}
