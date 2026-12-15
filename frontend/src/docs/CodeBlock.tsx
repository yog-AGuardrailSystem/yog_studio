import { useState } from 'react'
import { tokenizeYogLine } from '../lib/yogSyntax'
import { encodeShare } from '../lib/workbench'

const LABEL: Record<string, string> = { yog: 'YOG', sh: 'Terminal', powershell: 'PowerShell', json: 'JSON', python: 'Python',
  c: 'C', text: 'Text', http: 'HTTP' }

/** A docs code block: YOG is coloured, everything has a Copy button, and runnable YOG has "Open in Workbench". */
export function CodeBlock({ lang, meta, code }: { lang: string; meta: string; code: string }) {
  const [copied, setCopied] = useState(false)
  const error = /(^|\s)error=([a-z_]+)/.exec(meta)?.[2]
  // The Workbench takes actor/action/resource plus context facts; JSON-only examples (input ...) would be a dead end there.
  const runnable = lang === 'yog' && !/^\s*input\s/m.test(code)
  const copy = async () => {
    try { await navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 1500) } catch { /* clipboard blocked */ }
  }
  return (
    <figure className={`doc-code ${error ? 'doc-code-error' : ''}`} data-lang={lang}>
      <figcaption className="doc-code-bar">
        <span>{error ? `${LABEL[lang] ?? lang} · gives error ${error}` : LABEL[lang] ?? lang}</span>
        <span className="doc-code-actions">
          {runnable && (
            <a className="doc-code-btn" href={`/studio/workbench#p=${encodeShare(code)}`} data-testid="open-in-workbench">
              Open in Workbench
            </a>
          )}
          <button type="button" className="doc-code-btn" onClick={copy} aria-label="Copy code" data-testid="copy-code">
            {copied ? 'Copied ✓' : 'Copy'}
          </button>
        </span>
      </figcaption>
      <pre tabIndex={0}>
        <code>
          {lang === 'yog'
            ? code.split('\n').map((line, i) => (
                <span key={i} className="doc-line">
                  {tokenizeYogLine(line).map((t, j) => (t.kind === 'text' ? t.text : <span key={j} className={`y-${t.kind}`}>{t.text}</span>))}
                  {'\n'}
                </span>
              ))
            : code}
        </code>
      </pre>
    </figure>
  )
}
