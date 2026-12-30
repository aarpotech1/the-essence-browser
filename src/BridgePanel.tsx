import { useEffect, useRef, useState, type ReactNode } from 'react'
import { buildIndex, search, type LibraryIndex, type Shelf } from './bridge/library'

/* BRIDGE — Roger 2.0, the house AI's window. Its brain is the Library Mode
   engine ported from its own repo (bridge/layers/4-library/search.js): answers
   from the shelves alone, no key, no network, provenance on every part,
   UNPROVEN where the shelves hold nothing. */

/* The shelves that ride with the shell, in public/bridge/shelves/. */
const SHELVES = [
  'house-design',
  'autocad-curriculum',
  'college-curriculum',
  'dictionary',
  'economics-curriculum',
  'encyclopedia-index',
  'encyclopedia',
  'engineering-curriculum',
  'law-curriculum',
  'science-curriculum',
  'social-studies-curriculum',
  'terrys-math-curriculum'
]

const SUGGESTIONS = [
  'Design this shell',
  'What are your seven layers?',
  'What is not designable?',
  'How do you answer?'
]

type Turn = {
  q: string
  empty?: string
  hits?: { label: string; text: string }[]
  foot?: string
}

/* The shelves speak in the house markdown: **bold**, `code` and a leading #
   heading. Rendered as nodes, never as HTML, so a shelf cannot inject markup. */
function renderPassage(text: string) {
  const body = text.replace(/^#{1,6}\s*/, '')
  const out: ReactNode[] = []
  body.split(/\*\*(.+?)\*\*/g).forEach((part, i) => {
    if (i % 2 === 1) {
      out.push(<strong key={'b' + i}>{part}</strong>)
      return
    }
    part.split(/`([^`]+)`/g).forEach((seg, j) => {
      if (j % 2 === 1) out.push(<code key={'c' + i + '-' + j} className="bcode">{seg}</code>)
      else out.push(<span key={'s' + i + '-' + j}>{seg}</span>)
    })
  })
  return out
}

export default function BridgePanel() {
  const [phase, setPhase] = useState<'loading' | 'ready' | 'error'>('loading')
  const [status, setStatus] = useState('Loading the shelves…')
  const [turns, setTurns] = useState<Turn[]>([])
  const [question, setQuestion] = useState('')
  const indexRef = useRef<LibraryIndex | null>(null)
  const shelfCountRef = useRef(0)
  const logRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let alive = true
    Promise.all(SHELVES.map(async name => {
      const res = await fetch('bridge/shelves/' + name + '.json')
      if (!res.ok) throw new Error(name)
      const shelf = (await res.json()) as Partial<Shelf> & { id?: string }
      return {
        id: shelf.id || name,
        title: shelf.title || name,
        documents: (shelf.documents || []).map((d, i) => ({
          id: d.id || 'doc-' + name + '-' + (i + 1),
          title: d.title || 'untitled',
          text: d.text || ''
        }))
      } as Shelf
    }))
      .then(list => {
        if (!alive) return
        const standing = list.filter(s => s.documents.some(d => d.text.trim()))
        indexRef.current = buildIndex(standing)
        shelfCountRef.current = standing.length
        setPhase('ready')
        setStatus(
          'THE MERGE · ' + standing.length + ' shelves standing · ' +
          indexRef.current.passages.length + ' passages indexed · no key, no network'
        )
      })
      .catch(() => {
        if (!alive) return
        setPhase('error')
        setStatus('The shelves did not load — BRIDGE cannot answer without them.')
      })
    return () => { alive = false }
  }, [])

  /* keep the newest answer in view */
  useEffect(() => {
    const log = logRef.current
    if (log) log.scrollTop = log.scrollHeight
  }, [turns])

  const ask = (raw: string) => {
    const text = raw.trim()
    if (!text || phase !== 'ready' || !indexRef.current) return
    const result = search(indexRef.current, text, 3)
    const checked =
      result.passagesChecked + (result.passagesChecked === 1 ? ' passage' : ' passages') +
      ' on ' + shelfCountRef.current + (shelfCountRef.current === 1 ? ' shelf' : ' shelves')
    const turn: Turn = { q: text }
    if (!result.hits.length) {
      turn.empty = 'The shelves hold nothing on “' + text + '”. Looked through ' + checked + '. UNPROVEN.'
    } else {
      turn.hits = result.hits.map(h => ({
        label: h.passage.shelfTitle + ' · ' + h.passage.docTitle + ' · passage ' + h.passage.number,
        text: h.passage.text
      }))
      turn.foot = 'Answered from ' + checked + '.'
    }
    setTurns(t => [...t, turn])
    setQuestion('')
  }

  return (
    <div className="bridge">
      <div className="bridgeBar">
        <b>BRIDGE</b> · Roger 2.0 — the house AI · {status}
      </div>
      <div className="bridgeLog" ref={logRef}>
        {!turns.length && (
          <p className="bhead">Ask BRIDGE — it answers from the shelves alone, and marks UNPROVEN where they hold nothing.</p>
        )}
        {turns.map((t, i) => (
          <div key={i} className="bturn">
            <p className="bq">{t.q}</p>
            {t.empty && <p className="bempty">{t.empty}</p>}
            {t.hits && (
              <>
                <p className="bhead">From the shelves alone — no key</p>
                {t.hits.map((h, j) => (
                  <div key={j} className="bhit">
                    <span className="bprov">{h.label}</span>
                    {renderPassage(h.text)}
                  </div>
                ))}
                <p className="bfoot">{t.foot}</p>
              </>
            )}
          </div>
        ))}
        <div className="bchips">
          {SUGGESTIONS.map(s => (
            <button key={s} className="bchip" disabled={phase !== 'ready'} onClick={() => ask(s)}>{s}</button>
          ))}
        </div>
      </div>
      <div className="bridgeAsk">
        <input
          type="text"
          placeholder={phase === 'ready' ? 'Ask BRIDGE…' : 'Waiting for the shelves…'}
          aria-label="Ask BRIDGE"
          value={question}
          disabled={phase !== 'ready'}
          onChange={e => setQuestion(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') ask(question) }}
        />
        <button disabled={phase !== 'ready'} onClick={() => ask(question)}>Ask</button>
      </div>
    </div>
  )
}
