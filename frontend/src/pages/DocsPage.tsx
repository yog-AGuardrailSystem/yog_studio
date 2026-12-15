import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, NavLink, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import { pageBlocks, searchDocs, type Hit } from '../docs/content'
import { Markdown } from '../docs/MarkdownView'
import { DOCS_VERSION, findPage, PAGES, SECTIONS, type FlatPage } from '../docs/nav'
import '../docs/docs.css'

/** The docs: quiet on purpose. No 3D, no scramble, no entrance animation; just readable text, a sidebar and search. */
export default function DocsPage() {
  const { section, page } = useParams()
  const isHome = !section
  const current = isHome ? undefined : findPage(section, page)
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    setMenuOpen(false)
    document.title = current ? `${current.title} · YOG docs` : 'Docs · YOG Studio'
    const id = decodeURIComponent(location.hash.slice(1))
    const el = id ? document.getElementById(id) : null
    if (el) el.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [location.pathname, location.hash, current])

  if (!isHome && !current) return <Navigate to="/docs" replace />

  return (
    <div className="docs" data-no-scramble data-testid="docs">
      <div className="docs-shell">
        <button type="button" className="docs-menu-btn" aria-expanded={menuOpen} aria-controls="docs-sidebar"
          onClick={() => setMenuOpen((o) => !o)} data-testid="docs-menu">
          {menuOpen ? 'Close menu' : 'Menu'}
          <span className="docs-menu-where">{current ? current.section.title : 'Docs home'}</span>
        </button>

        <aside id="docs-sidebar" className={`docs-sidebar ${menuOpen ? 'is-open' : ''}`} aria-label="Docs pages">
          <DocsSearch />
          <nav>
            <NavLink to="/docs" end className="docs-side-link docs-side-home">Docs home</NavLink>
            {SECTIONS.map((s) => (
              <div key={s.slug} className="docs-side-group">
                <p className="docs-side-title">{s.title}</p>
                <ul>
                  {s.pages.map((p) => (
                    <li key={p.slug}>
                      <NavLink to={`/docs/${s.slug}/${p.slug}`} className="docs-side-link">{p.title}</NavLink>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </aside>

        {current ? <Article page={current} /> : <DocsHome />}
      </div>
    </div>
  )
}

function DocsHome() {
  const start = PAGES.find((p) => p.section.slug === 'getting-started' && p.slug === 'quickstart')!
  return (
    <main className="docs-main docs-home" id="docs-content">
      <p className="docs-badge">{DOCS_VERSION}</p>
      <h1>YOG documentation</h1>
      <p className="docs-lead">
        YOG decides whether an AI agent may take an action. You write the rules in a small, readable language; the engine
        answers ALLOW, DENY or REQUIRE_APPROVAL, the same way every time, and tells you why.
      </p>
      <div className="docs-home-start">
        <Link to={start.path} className="btn-primary">Start with your first policy</Link>
        <Link to="/docs/learn/facts" className="docs-link-quiet">Or learn the language step by step →</Link>
      </div>
      <div className="docs-cards">
        {SECTIONS.map((s) => (
          <section key={s.slug} className="docs-card">
            <h2><Link to={`/docs/${s.slug}/${s.pages[0].slug}`}>{s.title}</Link></h2>
            <ul>
              {s.pages.slice(0, 4).map((p) => <li key={p.slug}><Link to={`/docs/${s.slug}/${p.slug}`}>{p.title}</Link></li>)}
              {s.pages.length > 4 && <li className="docs-card-more">and {s.pages.length - 4} more</li>}
            </ul>
          </section>
        ))}
      </div>
    </main>
  )
}

function Article({ page }: { page: FlatPage }) {
  const blocks = pageBlocks(page)
  const toc = useMemo(() => blocks.flatMap((b) => (b.t === 'heading' && (b.level === 2 || b.level === 3) ? [b] : [])), [blocks])
  const prev = PAGES[page.index - 1]
  const next = PAGES[page.index + 1]
  const active = useActiveHeading(toc.map((h) => h.id), page.path)
  return (
    <>
      <main className="docs-main" id="docs-content">
        <nav className="docs-crumbs" aria-label="Breadcrumb">
          <Link to="/docs">Docs</Link><span aria-hidden="true">/</span>
          <Link to={`/docs/${page.section.slug}/${page.section.pages[0].slug}`}>{page.section.title}</Link>
          <span className="docs-badge docs-badge-inline">{DOCS_VERSION}</span>
        </nav>
        <article className="doc-prose" data-testid="doc-article">
          <Markdown blocks={blocks} />
        </article>
        <nav className="docs-pager" aria-label="Previous and next page">
          {prev ? (
            <Link to={prev.path} className="docs-pager-link" data-testid="doc-prev">
              <span>Previous</span>{prev.title}
            </Link>
          ) : <span />}
          {next ? (
            <Link to={next.path} className="docs-pager-link docs-pager-next" data-testid="doc-next">
              <span>Next</span>{next.title}
            </Link>
          ) : <span />}
        </nav>
      </main>
      <aside className="docs-toc" aria-label="On this page">
        {toc.length > 0 && (
          <>
            <p className="docs-side-title">On this page</p>
            <ul>
              {toc.map((h) => (
                <li key={h.id} className={h.level === 3 ? 'docs-toc-sub' : ''}>
                  <a href={`#${h.id}`} className={active === h.id ? 'is-active' : ''}>{h.text}</a>
                </li>
              ))}
            </ul>
          </>
        )}
      </aside>
    </>
  )
}

/** The heading nearest the top of the window, for the "On this page" highlight. */
function useActiveHeading(ids: string[], key: string): string | null {
  const [active, setActive] = useState<string | null>(null)
  useEffect(() => {
    setActive(ids[0] ?? null)
    if (!ids.length || typeof IntersectionObserver === 'undefined') return
    const els = ids.map((id) => document.getElementById(id)).filter((e): e is HTMLElement => !!e)
    const io = new IntersectionObserver((entries) => {
      const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
      if (visible[0]) setActive(visible[0].target.id)
    }, { rootMargin: '-80px 0px -70% 0px' })
    els.forEach((e) => io.observe(e))
    return () => io.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
  return active
}

function DocsSearch() {
  const [q, setQ] = useState('')
  const [sel, setSel] = useState(0)
  const hits: Hit[] = useMemo(() => searchDocs(q), [q])
  const nav = useNavigate()
  const input = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      if (e.key === '/' && !(t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable))) {
        e.preventDefault()
        input.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const go = (h: Hit) => {
    nav(h.id ? `${h.page.path}#${h.id}` : h.page.path)
    setQ('')
  }

  return (
    <div className="docs-search" role="search">
      <label htmlFor="docs-search-input" className="sr-only">Search the docs</label>
      <input
        id="docs-search-input" ref={input} type="search" value={q} placeholder="Search docs   /" autoComplete="off"
        data-testid="docs-search"
        onChange={(e) => { setQ(e.target.value); setSel(0) }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(s + 1, hits.length - 1)) }
          if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)) }
          if (e.key === 'Enter' && hits[sel]) go(hits[sel])
          if (e.key === 'Escape') setQ('')
        }}
        aria-controls="docs-search-results" aria-expanded={q.length > 1}
      />
      {q.trim().length > 1 && (
        <ul id="docs-search-results" className="docs-search-results" data-testid="docs-search-results">
          {hits.length === 0 && <li className="docs-search-empty">No page mentions “{q}”.</li>}
          {hits.map((h, i) => (
            <li key={`${h.page.path}#${h.id}`}>
              <button type="button" className={i === sel ? 'is-selected' : ''} onMouseEnter={() => setSel(i)} onClick={() => go(h)}>
                <span className="docs-search-title">{h.page.title}{h.heading ? ` › ${h.heading}` : ''}</span>
                <span className="docs-search-snippet">{h.snippet}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
