/* BRIDGE — Library Mode engine, ported from bridge/layers/4-library/search.js
   (BRIDGE, born Roger — THE MERGE, AARPOTECH). No key, no network, no model:
   everything runs on what stands on the shelves, and the caller says so
   plainly, marking UNPROVEN, when they hold nothing. */

const STOP_WORDS =
  'the a an and or but if then than that this these those there here of in on at to ' +
  'for from by with without about into over under is are was were be been being am ' +
  'do does did done has have had having will would shall should can could may might ' +
  'i me my we our us you your he she it its they them their who whom whose which what ' +
  'when where why how not no yes so as all any some each every more most very just ' +
  'please tell says say said explain describe give show about'

const STOP: Record<string, boolean> = {}
for (const word of STOP_WORDS.split(' ')) STOP[word] = true

const MAX_PASSAGE = 700

export type ShelfDoc = { id: string; title: string; text: string }
export type Shelf = { id: string; title: string; note?: string; documents: ShelfDoc[] }

export type Passage = {
  shelfId: string
  shelfTitle: string
  docId: string
  docTitle: string
  number: number
  text: string
  counts: Record<string, number>
  length: number
}
export type LibraryIndex = { passages: Passage[] }
export type Hit = { passage: Passage; score: number; matched: number; coverage: number }
export type SearchResult = { terms: string[]; passagesChecked: number; hits: Hit[] }

function tokenize(text: string): string[] {
  const words = String(text || '').toLowerCase().match(/[a-z0-9]+/g) || []
  const out: string[] = []
  for (const word of words) {
    if (word.length > 2 && !STOP[word]) out.push(word)
  }
  return out
}

function unique(words: string[]): string[] {
  const seen: Record<string, boolean> = {}
  const out: string[] = []
  for (const word of words) {
    if (!seen[word]) { seen[word] = true; out.push(word) }
  }
  return out
}

function chunkBySentence(block: string): string[] {
  const bits = block.match(/[^.!?]+[.!?]*\s*/g) || [block]
  const chunks: string[] = []
  let current = ''
  for (const bit of bits) {
    if (current && (current + bit).length > MAX_PASSAGE) {
      chunks.push(current)
      current = bit
    } else {
      current += bit
    }
  }
  if (current.trim()) chunks.push(current)
  return chunks
}

/* A passage is a paragraph, or a long paragraph cut at sentences. */
export function passages(text: string): string[] {
  const out: string[] = []
  String(text || '')
    .split(/\n\s*\n/)
    .forEach(block => {
      const clean = block.replace(/\s+/g, ' ').trim()
      if (!clean) return
      if (clean.length <= MAX_PASSAGE) {
        out.push(clean)
      } else {
        chunkBySentence(clean).forEach(chunk => {
          const tidy = chunk.trim()
          if (tidy) out.push(tidy)
        })
      }
    })
  return out
}

export function buildIndex(shelves: Shelf[]): LibraryIndex {
  const items: Passage[] = []
  for (const shelf of shelves) {
    for (const doc of shelf.documents || []) {
      passages(doc.text).forEach((text, i) => {
        const counts: Record<string, number> = {}
        const tokens = tokenize(text)
        tokens.forEach(token => { counts[token] = (counts[token] || 0) + 1 })
        items.push({
          shelfId: shelf.id,
          shelfTitle: shelf.title,
          docId: doc.id,
          docTitle: doc.title,
          number: i + 1,
          text,
          counts,
          length: tokens.length
        })
      })
    }
  }
  return { passages: items }
}

/* Words of the question that weigh; a passage answers only when it holds
   enough of them to be an answer, and not a coincidence. A question of one
   or two content words is matched whole here — a single keyword cannot
   carry an answer (the port tightens the original 40% floor for those). */
export function search(index: LibraryIndex | null, question: string, limit?: number): SearchResult {
  const terms = unique(tokenize(question))
  const items = (index && index.passages) || []
  const result: SearchResult = { terms, passagesChecked: items.length, hits: [] }
  if (!terms.length || !items.length) return result

  const needed = terms.length <= 2 ? terms.length : Math.max(2, Math.ceil(terms.length * 0.4))

  const df: Record<string, number> = {}
  terms.forEach(term => { df[term] = 0 })
  items.forEach(passage => {
    terms.forEach(term => { if (passage.counts[term]) df[term]++ })
  })

  const scored: Hit[] = []
  items.forEach(passage => {
    let matched = 0
    let score = 0
    terms.forEach(term => {
      const tf = passage.counts[term] || 0
      if (!tf) return
      matched++
      const idf = Math.log(1 + items.length / (1 + df[term]))
      score += (1 + Math.log(1 + tf)) * idf
    })
    if (matched < needed) return
    if (matched / terms.length < 0.4) return
    scored.push({
      passage,
      score: score / Math.sqrt(Math.max(4, passage.length)),
      matched,
      coverage: matched / terms.length
    })
  })

  scored.sort((a, b) => b.score - a.score || b.coverage - a.coverage)
  result.hits = scored.slice(0, limit || 3)
  return result
}
