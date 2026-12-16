// Docs: "Docs" sits next to Home in the menu; sidebar navigation, deep links with anchors, search, prev/next,
// copy + "Open in Workbench" on YOG examples, the mobile menu, an unknown page falls back to /docs; no console errors.
import { BASE, check, launch, overflowX, summary, watch } from './lib.mjs'

const b = await launch()
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } })
const page = await ctx.newPage()
const errors = []
watch(page, errors)

// ---- menu: Docs next to Home
await page.goto(BASE + '/')
await page.waitForSelector('[data-testid=nav-docs]', { timeout: 30000 })
const navText = await page.locator('header nav, header').first().innerText()
check('menu shows Docs after Home', /Home[\s\S]*Docs/.test(navText), navText.slice(0, 120))
await page.getByTestId('nav-docs').click()
await page.waitForSelector('[data-testid=docs]')
check('Docs link opens /docs', new URL(page.url()).pathname === '/docs')
const groups = await page.locator('.docs-side-group').count()
check('sidebar lists every section', groups >= 9, String(groups))

// ---- sidebar navigation
await page.locator('.docs-side-link', { hasText: 'Install' }).first().click()
await page.waitForSelector('[data-testid=doc-article] h1')
check('sidebar opens a page', (await page.locator('[data-testid=doc-article] h1').innerText()).includes('Install'))
check('active link marked', (await page.locator('.docs-side-link.active', { hasText: 'Install' }).count()) === 1)

// ---- prev / next
await page.getByTestId('doc-next').click()
await page.waitForFunction(() => location.pathname !== '/docs/getting-started/install')
check('next link moves on', new URL(page.url()).pathname.startsWith('/docs/'))
// click the NEW page's prev link (the old article can still be on screen for a moment after the URL changes)
const back = page.locator('[data-testid=doc-prev][href="/docs/getting-started/install"]')
const backOk = await back.click({ timeout: 10000 }).then(() => page.waitForFunction(() => location.pathname === '/docs/getting-started/install', null, { timeout: 10000 })).then(() => true, () => false)
check('prev link moves back', backOk, new URL(page.url()).pathname)

// ---- deep link with anchor
await page.goto(BASE + '/docs/help/errors#facts-rules-and-variables')
await page.waitForSelector('#facts-rules-and-variables')
const landed = await page.waitForFunction(() => { const t = document.getElementById('facts-rules-and-variables')?.getBoundingClientRect().top; return t > -5 && t < 400 }, null, { timeout: 5000 }).then(() => true, () => false)
check('deep link scrolls to its heading', landed)
check('table of contents on wide screens', await page.locator('.docs-toc').isVisible())

// ---- code blocks
await page.goto(BASE + '/docs/getting-started/quickstart')
await page.waitForSelector('[data-testid=copy-code]')
check('code blocks have a copy button', (await page.getByTestId('copy-code').count()) >= 1)
const wb = page.getByTestId('open-in-workbench').first()
if (await wb.count()) {
  const href = await wb.getAttribute('href')
  check('Open in Workbench uses a share link', /^\/studio\/workbench#p=/.test(href || ''), href)
} else check('Open in Workbench present on quickstart', false)

// ---- search
await page.goto(BASE + '/docs')
await page.waitForSelector('[data-testid=docs-search]')
await page.keyboard.press('/')
check('/ focuses search', await page.evaluate(() => document.activeElement?.id === 'docs-search-input'))
await page.keyboard.type('require_approval')
await page.waitForSelector('[data-testid=docs-search-results] button')
const hits = await page.locator('[data-testid=docs-search-results] button').count()
check('search finds pages', hits >= 1, String(hits))
await page.keyboard.press('Enter')
await page.waitForSelector('[data-testid=doc-article] h1')
check('Enter opens the top hit', new URL(page.url()).pathname.startsWith('/docs/'))

// ---- unknown page
await page.goto(BASE + '/docs/nope/missing')
const fellBack = await page.waitForFunction(() => location.pathname === '/docs', null, { timeout: 10000 }).then(() => true, () => false)
check('unknown page falls back to /docs', fellBack, new URL(page.url()).pathname)

// ---- mobile
const mob = await b.newContext({ viewport: { width: 390, height: 844 } })
const mp = await mob.newPage()
watch(mp, errors)
await mp.goto(BASE + '/docs/learn/facts')
await mp.waitForSelector('[data-testid=docs-menu]')
check('mobile: Docs link visible', await mp.getByTestId('nav-docs').isVisible())
check('mobile: sidebar hidden until Menu', !(await mp.locator('#docs-sidebar').isVisible()) || (await mp.locator('#docs-sidebar.is-open').count()) === 0)
await mp.getByTestId('docs-menu').click()
await mp.waitForSelector('#docs-sidebar.is-open')
await mp.locator('#docs-sidebar .docs-side-link', { hasText: 'Rules' }).first().click()
const mobOk = await mp.waitForFunction(() => location.pathname === '/docs/learn/rules', null, { timeout: 10000 }).then(() => true, () => false)
check('mobile: menu navigates', mobOk, new URL(mp.url()).pathname)
check('mobile: no sideways scroll', (await overflowX(mp)) <= 1, String(await overflowX(mp)))

const real = errors.filter((e) => !/favicon|ResizeObserver|WebGL|GPU/i.test(e))
check('no console errors', real.length === 0, real.slice(0, 3).join(' | '))
await b.close()
process.exit(summary() ? 1 : 0)
