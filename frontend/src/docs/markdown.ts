// A small Markdown reader for the docs pages. It handles only what the docs use: headings, paragraphs, lists, fenced code,
// tables, callouts (> [!NOTE]), rules, and inline `code`, **bold**, *italic* and [links](/x). The output is plain data that
// Markdown.tsx turns into React elements, so no HTML string is ever injected (the CSP stays strict). Pure: unit-tested.

export type Inline =
  | { t: 'text'; v: string }
  | { t: 'code'; v: string }
  | { t: 'strong'; c: Inline[] }
  | { t: 'em'; c: Inline[] }
  | { t: 'link'; href: string; c: Inline[] }

export type Block =
  | { t: 'heading'; level: 1 | 2 | 3 | 4; id: string; text: string; c: Inline[] }
  | { t: 'para'; c: Inline[] }
  | { t: 'list'; ordered: boolean; items: Inline[][] }
  | { t: 'code'; lang: string; meta: string; code: string }
  | { t: 'table'; head: Inline[][]; rows: Inline[][][] }
  | { t: 'callout'; kind: 'note' | 'tip' | 'warning'; blocks: Block[] }
  | { t: 'hr' }

export function slugify(text: string): string {
  return text.toLowerCase().replace(/`/g, '').replace(/[^a-z0-9 _-]/g, '').trim().replace(/[\s_]+/g, '-').replace(/-+/g, '-')
}

/** Inline markup to a tree. Unclosed markers stay as literal text. */
export function parseInline(src: string): Inline[] {
  const out: Inline[] = []
  let buf = ''
  const flush = () => { if (buf) { out.push({ t: 'text', v: buf }); buf = '' } }
  let i = 0
  while (i < src.length) {
    const c = src[i]
    if (c === '`') {
      const end = src.indexOf('`', i + 1)
      if (end > i) { flush(); out.push({ t: 'code', v: src.slice(i + 1, end) }); i = end + 1; continue }
    }
    if (c === '*' && src[i + 1] === '*') {
      const end = src.indexOf('**', i + 2)
      if (end > i + 2) { flush(); out.push({ t: 'strong', c: parseInline(src.slice(i + 2, end)) }); i = end + 2; continue }
    }
    if (c === '*' && src[i + 1] !== ' ') {
      const end = src.indexOf('*', i + 1)
      if (end > i + 1) { flush(); out.push({ t: 'em', c: parseInline(src.slice(i + 1, end)) }); i = end + 1; continue }
    }
    if (c === '[') {
      const close = src.indexOf('](', i)
      const end = close > i ? src.indexOf(')', close + 2) : -1
      if (close > i && end > close) {
        flush()
        out.push({ t: 'link', href: src.slice(close + 2, end), c: parseInline(src.slice(i + 1, close)) })
        i = end + 1
        continue
      }
    }
    buf += c
    i++
  }
  flush()
  return out
}

export function inlineText(nodes: Inline[]): string {
  return nodes.map((n) => (n.t === 'text' || n.t === 'code' ? n.v : inlineText(n.c))).join('')
}

const cells = (row: string) => row.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((s) => parseInline(s.trim()))

/** Markdown text to blocks. Heading ids are unique within the page. */
export function parseMarkdown(src: string, seen: Map<string, number> = new Map()): Block[] {
  const lines = src.replace(/\r\n?/g, '\n').split('\n')
  const blocks: Block[] = []
  let i = 0
  const uniq = (base: string) => {
    const n = seen.get(base) ?? 0
    seen.set(base, n + 1)
    return n ? `${base}-${n + 1}` : base
  }
  while (i < lines.length) {
    const line = lines[i]
    if (!line.trim()) { i++; continue }

    const fence = /^```(\S*)\s*(.*)$/.exec(line)
    if (fence) {
      const body: string[] = []
      i++
      while (i < lines.length && !/^```\s*$/.test(lines[i])) body.push(lines[i++])
      i++
      blocks.push({ t: 'code', lang: fence[1] || 'text', meta: fence[2].trim(), code: body.join('\n') })
      continue
    }

    const h = /^(#{1,4})\s+(.*)$/.exec(line)
    if (h) {
      const c = parseInline(h[2].trim())
      const text = inlineText(c)
      blocks.push({ t: 'heading', level: h[1].length as 1 | 2 | 3 | 4, id: uniq(slugify(text)), text, c })
      i++
      continue
    }

    if (/^(-{3,}|\*{3,})\s*$/.test(line)) { blocks.push({ t: 'hr' }); i++; continue }

    if (line.startsWith('>')) {
      const body: string[] = []
      while (i < lines.length && lines[i].startsWith('>')) body.push(lines[i++].replace(/^>\s?/, ''))
      const m = /^\[!(NOTE|TIP|WARNING)\]\s*$/i.exec(body[0] ?? '')
      const kind = (m ? m[1].toLowerCase() : 'note') as 'note' | 'tip' | 'warning'
      blocks.push({ t: 'callout', kind, blocks: parseMarkdown((m ? body.slice(1) : body).join('\n'), seen) })
      continue
    }

    if (line.trim().startsWith('|') && i + 1 < lines.length && /^\s*\|?[\s:|-]+\|[\s:|-]*$/.test(lines[i + 1])) {
      const head = cells(line)
      i += 2
      const rows: Inline[][][] = []
      while (i < lines.length && lines[i].trim().startsWith('|')) rows.push(cells(lines[i++]))
      blocks.push({ t: 'table', head, rows })
      continue
    }

    const item = /^(\s*)([-*]|\d+\.)\s+(.*)$/.exec(line)
    if (item) {
      const ordered = /\d/.test(item[2])
      const items: string[] = []
      while (i < lines.length) {
        const m = /^(\s*)([-*]|\d+\.)\s+(.*)$/.exec(lines[i])
        if (m && /\d/.test(m[2]) === ordered) { items.push(m[3]); i++; continue }
        if (lines[i].trim() && /^\s{2,}\S/.test(lines[i]) && items.length) { items[items.length - 1] += ' ' + lines[i].trim(); i++; continue }
        break
      }
      blocks.push({ t: 'list', ordered, items: items.map(parseInline) })
      continue
    }

    const para: string[] = []
    while (i < lines.length && lines[i].trim() && !/^(```|#{1,4}\s|>|\s*([-*]|\d+\.)\s|\s*\|)/.test(lines[i])) para.push(lines[i++].trim())
    if (!para.length) { para.push(lines[i++].trim()) }
    blocks.push({ t: 'para', c: parseInline(para.join(' ')) })
  }
  return blocks
}

/** Every searchable word of a page, headings first. */
export function blocksText(blocks: Block[]): string {
  return blocks.map((b) => {
    switch (b.t) {
      case 'heading': return b.text
      case 'para': return inlineText(b.c)
      case 'list': return b.items.map(inlineText).join(' ')
      case 'code': return b.code
      case 'table': return [...b.head, ...b.rows.flat()].map(inlineText).join(' ')
      case 'callout': return blocksText(b.blocks)
      default: return ''
    }
  }).join('\n')
}
