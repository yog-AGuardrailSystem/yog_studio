import { Fragment, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { CodeBlock } from './CodeBlock'
import type { Block, Inline } from './markdown'

function InlineNodes({ nodes }: { nodes: Inline[] }) {
  return (
    <>
      {nodes.map((n, i) => {
        switch (n.t) {
          case 'text': return <Fragment key={i}>{n.v}</Fragment>
          case 'code': return <code key={i}>{n.v}</code>
          case 'strong': return <strong key={i}><InlineNodes nodes={n.c} /></strong>
          case 'em': return <em key={i}><InlineNodes nodes={n.c} /></em>
          case 'link':
            if (/^https?:\/\//.test(n.href)) {
              return <a key={i} href={n.href} target="_blank" rel="noreferrer">{<InlineNodes nodes={n.c} />}</a>
            }
            if (n.href.startsWith('#')) return <a key={i} href={n.href}><InlineNodes nodes={n.c} /></a>
            return <Link key={i} to={n.href}><InlineNodes nodes={n.c} /></Link>
        }
      })}
    </>
  )
}

const CALLOUT = { note: 'Note', tip: 'Tip', warning: 'Careful' }

export function Markdown({ blocks }: { blocks: Block[] }): ReactNode {
  return blocks.map((b, i) => {
    switch (b.t) {
      case 'heading': {
        const H = `h${b.level}` as 'h1' | 'h2' | 'h3' | 'h4'
        return (
          <H key={i} id={b.id}>
            <InlineNodes nodes={b.c} />
            {b.level > 1 && <a className="doc-anchor" href={`#${b.id}`} aria-label={`Link to ${b.text}`}>#</a>}
          </H>
        )
      }
      case 'para': return <p key={i}><InlineNodes nodes={b.c} /></p>
      case 'list': {
        const L = b.ordered ? 'ol' : 'ul'
        return <L key={i}>{b.items.map((it, j) => <li key={j}><InlineNodes nodes={it} /></li>)}</L>
      }
      case 'code': return <CodeBlock key={i} lang={b.lang} meta={b.meta} code={b.code} />
      case 'table':
        return (
          <div key={i} className="doc-table" tabIndex={0}>
            <table>
              <thead><tr>{b.head.map((c, j) => <th key={j}><InlineNodes nodes={c} /></th>)}</tr></thead>
              <tbody>{b.rows.map((r, j) => <tr key={j}>{r.map((c, k) => <td key={k}><InlineNodes nodes={c} /></td>)}</tr>)}</tbody>
            </table>
          </div>
        )
      case 'callout':
        return (
          <aside key={i} className={`doc-callout doc-callout-${b.kind}`}>
            <p className="doc-callout-title">{CALLOUT[b.kind]}</p>
            <Markdown blocks={b.blocks} />
          </aside>
        )
      case 'hr': return <hr key={i} />
    }
  })
}
