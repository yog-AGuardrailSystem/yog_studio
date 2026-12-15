// One list of YOG words, shared by the Monaco language (lib/yogLanguage.ts) and the docs code blocks (docs/CodeBlock.tsx).
// Language v2 (engine 1.0, docs/SPEC.md section 2).

export const YOG_KEYWORDS = [
  'version', 'input', 'fact', 'rule', 'allow', 'deny', 'require_approval', 'query', 'not', 'obligation',
] as const

export const YOG_BUILTINS = ['in', 'matches', 'glob', 'under', 'starts_with', 'ends_with', 'contains', 'cidr'] as const

export const YOG_LITERALS = ['true', 'false'] as const

export type YogTokenKind = 'comment' | 'string' | 'number' | 'operator' | 'keyword' | 'builtin' | 'literal' | 'wildcard'
  | 'variable' | 'predicate' | 'constant' | 'text'

const KW = new Set<string>(YOG_KEYWORDS)
const BI = new Set<string>(YOG_BUILTINS)
const LIT = new Set<string>(YOG_LITERALS)

/** Split one line of YOG into coloured pieces. Pure; the pieces join back to the exact line. */
export function tokenizeYogLine(line: string): { kind: YogTokenKind; text: string }[] {
  const out: { kind: YogTokenKind; text: string }[] = []
  const re = /(#.*$)|("[^"]*"?)|(-?\b\d+\b)|(==|!=|<=|>=|<|>)|([A-Za-z_][A-Za-z0-9_.]*)/g
  let last = 0
  for (let m = re.exec(line); m; m = re.exec(line)) {
    if (m.index > last) out.push({ kind: 'text', text: line.slice(last, m.index) })
    const t = m[0]
    let kind: YogTokenKind
    if (m[1]) kind = 'comment'
    else if (m[2]) kind = 'string'
    else if (m[3]) kind = 'number'
    else if (m[4]) kind = 'operator'
    else if (t === '_') kind = 'wildcard'
    else if (KW.has(t)) kind = 'keyword'
    else if (LIT.has(t)) kind = 'literal'
    else if (/^[A-Z]/.test(t)) kind = 'variable'
    else if (line[re.lastIndex] === '(') kind = BI.has(t) ? 'builtin' : 'predicate'
    else kind = 'constant'
    out.push({ kind, text: t })
    last = re.lastIndex
  }
  if (last < line.length) out.push({ kind: 'text', text: line.slice(last) })
  return out
}
