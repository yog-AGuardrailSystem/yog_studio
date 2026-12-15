// The Markdown of every docs page, bundled at build time (no fetch, works offline), plus a tiny search over it.
import { blocksText, parseMarkdown, type Block } from './markdown'
import { PAGES, type FlatPage } from './nav'

const RAW = import.meta.glob('./content/**/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>

export function pageSource(p: FlatPage): string {
  return RAW[`./content/${p.section.slug}/${p.slug}.md`] ?? `# ${p.title}\n\nThis page is being written.`
}

const parsed = new Map<string, Block[]>()
export function pageBlocks(p: FlatPage): Block[] {
  let b = parsed.get(p.path)
  if (!b) { b = parseMarkdown(pageSource(p)); parsed.set(p.path, b) }
  return b
}

export interface Hit { page: FlatPage; heading: string | null; id: string | null; snippet: string; score: number }

interface Entry { page: FlatPage; heading: string | null; id: string | null; text: string }
let index: Entry[] | null = null

function buildIndex(): Entry[] {
  const out: Entry[] = []
  for (const page of PAGES) {
    let cur: Entry = { page, heading: null, id: null, text: page.summary }
    out.push(cur)
    for (const b of pageBlocks(page)) {
      if (b.t === 'heading' && b.level > 1) {
        cur = { page, heading: b.text, id: b.id, text: '' }
        out.push(cur)
      } else if (b.t !== 'heading') {
        cur.text += ' ' + blocksText([b])
      }
    }
  }
  return out
}

/** Every word of the query must appear in the page title, the heading or the text. Titles and headings rank first. */
export function searchDocs(query: string, limit = 8): Hit[] {
  const words = query.toLowerCase().split(/\s+/).filter((w) => w.length > 1)
  if (!words.length) return []
  index ??= buildIndex()
  const hits: Hit[] = []
  for (const e of index) {
    const title = e.page.title.toLowerCase()
    const head = (e.heading ?? '').toLowerCase()
    const text = e.text.toLowerCase()
    if (!words.every((w) => title.includes(w) || head.includes(w) || text.includes(w))) continue
    let score = 0
    for (const w of words) score += (title.includes(w) ? 6 : 0) + (head.includes(w) ? 4 : 0) + (text.includes(w) ? 1 : 0)
    const at = text.indexOf(words[0])
    const start = Math.max(0, at - 40)
    const snippet = at < 0 ? e.text.trim().slice(0, 110) : (start ? '…' : '') + e.text.slice(start, start + 120).trim() + '…'
    hits.push({ page: e.page, heading: e.heading, id: e.id, snippet: snippet.replace(/\s+/g, ' '), score })
  }
  return hits.sort((a, b) => b.score - a.score || a.page.index - b.page.index).slice(0, limit)
}
