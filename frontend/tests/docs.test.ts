// The docs Markdown reader and the YOG highlighter. Run with `npm run test:mirror`.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { blocksText, parseInline, parseMarkdown, slugify } from '../src/docs/markdown.ts'
import { tokenizeYogLine } from '../src/lib/yogSyntax.ts'

test('headings get unique slug ids', () => {
  const b = parseMarkdown('# Title\n\n## The idea\n\ntext\n\n## The idea\n\n### `under` paths')
  const ids = b.flatMap((x) => (x.t === 'heading' ? [x.id] : []))
  assert.deepEqual(ids, ['title', 'the-idea', 'the-idea-2', 'under-paths'])
  assert.equal(slugify('unbound_in_not'), 'unbound-in-not')
})

test('fenced code keeps its text, language and meta exactly', () => {
  const b = parseMarkdown('```yog error=fact_not_ground\nfact role(Alice, admin)\n    # indented * not a list\n```\n')
  assert.deepEqual(b, [{ t: 'code', lang: 'yog', meta: 'error=fact_not_ground', code: 'fact role(Alice, admin)\n    # indented * not a list' }])
})

test('lists, tables, callouts and paragraphs', () => {
  const b = parseMarkdown('- one\n- two\n  continued\n\n1. a\n2. b\n\n| A | B |\n|---|---|\n| `x` | y |\n\n> [!WARNING]\n> Careful **now**\n\nPlain\ntext')
  assert.deepEqual(b.map((x) => x.t), ['list', 'list', 'table', 'callout', 'para'])
  const ul = b[0]
  assert.ok(ul.t === 'list' && !ul.ordered && ul.items.length === 2)
  assert.ok(b[1].t === 'list' && b[1].ordered)
  const call = b[3]
  assert.ok(call.t === 'callout' && call.kind === 'warning')
  assert.match(blocksText(b), /continued[\s\S]*Careful now[\s\S]*Plain text/)
})

test('inline code, bold, italic and links; unclosed markers stay literal', () => {
  assert.deepEqual(parseInline('a `b*c` **d** *e* [f](/docs/x#y) 2 * 3 [g'), [
    { t: 'text', v: 'a ' }, { t: 'code', v: 'b*c' }, { t: 'text', v: ' ' }, { t: 'strong', c: [{ t: 'text', v: 'd' }] },
    { t: 'text', v: ' ' }, { t: 'em', c: [{ t: 'text', v: 'e' }] }, { t: 'text', v: ' ' },
    { t: 'link', href: '/docs/x#y', c: [{ t: 'text', v: 'f' }] }, { t: 'text', v: ' 2 * 3 [g' },
  ])
})

test('YOG highlighter: every piece joins back to the line, and kinds are right', () => {
  const line = '    under(P, "/workspace")  # not a "string"'
  const toks = tokenizeYogLine(line)
  assert.equal(toks.map((t) => t.text).join(''), line)
  const kinds = Object.fromEntries(toks.filter((t) => t.kind !== 'text').map((t) => [t.text, t.kind]))
  assert.equal(kinds['under'], 'builtin')
  assert.equal(kinds['P'], 'variable')
  assert.equal(kinds['"/workspace"'], 'string')
  assert.equal(kinds['# not a "string"'], 'comment')
  const head = Object.fromEntries(tokenizeYogLine('require_approval run_tool(Agent, _): true').filter((t) => t.kind !== 'text').map((t) => [t.text, t.kind]))
  assert.deepEqual(head, { require_approval: 'keyword', run_tool: 'predicate', Agent: 'variable', _: 'wildcard', true: 'literal' })
})
