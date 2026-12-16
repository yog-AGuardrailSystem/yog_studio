// Theme button: a moon in every header (marketing, hub, Studio tools, workbench). Clicking turns it into a sun and the
// site white + gold; the choice survives a reload and a page change; the 3D globe keeps running; no console errors.
import { BASE, check, launch, summary, watch } from './lib.mjs'

const b = await launch()
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } })
const page = await ctx.newPage()
const errors = []
watch(page, errors)

const theme = () => page.evaluate(() => document.documentElement.dataset.theme)
const icon = () => page.getByTestId('theme-toggle').getAttribute('data-icon')
const ground = (sel) => page.evaluate((s) => getComputedStyle(document.querySelector(s)).backgroundColor, sel)
const isLightGround = (rgb) => { const m = /rgba?\((\d+), (\d+), (\d+)/.exec(rgb || ''); return !!m && +m[1] > 240 && +m[2] > 235 && +m[3] > 225 }

// ---- every header has the button, dark (moon) by default
for (const [name, path, sel] of [['home', '/', '.mkt'], ['how it works', '/how-it-works', '.mkt'], ['download', '/download', '.mkt'],
  ['hub', '/studio', '.hub-stage'], ['workbench', '/studio/workbench', '.studio-dark'], ['a tool page', '/studio/why', '.studio-dark'], ['sandbox', '/check', '.studio-dark']]) {
  await page.goto(BASE + path)
  await page.waitForSelector('[data-testid=theme-toggle]', { timeout: 30000 })
  check(`${name}: theme button in the header`, (await page.getByTestId('theme-toggle').count()) === 1)
  check(`${name}: no motion on/off button`, (await page.locator('[data-testid=motion-toggle]').count()) === 0)
  check(`${name}: dark by default (moon)`, (await theme()) === 'dark' && (await icon()) === 'moon' && !isLightGround(await ground(sel)), await ground(sel))
}

// ---- click: moon -> sun, page turns white + gold
await page.goto(BASE + '/')
await page.waitForSelector('[data-testid=theme-toggle]')
await page.getByTestId('theme-toggle').click()
// wait for the icon, not a fixed time: on CI the software-rendered globe can delay React's re-render past 1.3 s
const sunUp = await page.waitForFunction(() => document.querySelector('[data-testid=theme-toggle]')?.getAttribute('data-icon') === 'sun', null, { timeout: 8000 }).then(() => true, () => false)
await page.waitForTimeout(1300)
check('click turns the moon into a sun', sunUp, String(await icon()))
check('the page is in the light theme', (await theme()) === 'light')
check('the home page ground is white', isLightGround(await ground('.mkt')), await ground('.mkt'))
check('the primary button stays gold', (await page.evaluate(() => getComputedStyle(document.querySelector('.mkt .btn-primary')).backgroundColor)) === 'rgb(245, 185, 66)')
check('headings are dark ink on white', await page.evaluate(() => { const c = getComputedStyle(document.querySelector('.mkt h1')).color; const m = /(\d+), (\d+), (\d+)/.exec(c); return !!m && +m[1] < 80 }))
check('the button says what it does next', (await page.getByTestId('theme-toggle').getAttribute('aria-pressed')) === 'true')

// ---- remembered across reloads and pages (set before first paint: no dark flash)
await page.reload()
check('after a reload the theme is set before the app runs', (await theme()) === 'light')
await page.waitForSelector('[data-testid=theme-toggle]')
check('after a reload it is still the sun', (await icon()) === 'sun')
for (const [name, path, sel] of [['hub', '/studio', '.hub-stage'], ['workbench', '/studio/workbench', '.studio-dark'], ['a tool page', '/studio/why', '.studio-dark']]) {
  await page.goto(BASE + path)
  await page.waitForSelector('[data-testid=theme-toggle]', { timeout: 30000 })
  check(`${name}: light ground`, isLightGround(await ground(sel)), await ground(sel))
}

// ---- the hub's 3D scene still renders in the light theme
await page.goto(BASE + '/studio')
check('hub 3D scene is ready in the light theme', await page.waitForSelector('[data-testid=hub-stage][data-ready=scene]', { timeout: 90000 }).then(() => true).catch(() => false))

// ---- click again: back to dark
await page.getByTestId('theme-toggle').click()
await page.waitForFunction(() => document.querySelector('[data-testid=theme-toggle]')?.getAttribute('data-icon') === 'moon', null, { timeout: 8000 }).catch(() => {})
check('click the sun: back to the moon and the dark theme', (await icon()) === 'moon' && (await theme()) === 'dark')

const real = errors.filter((e) => !/favicon|ResizeObserver|WebGL|GPU/i.test(e))
check('no console errors', real.length === 0, real.slice(0, 3).join(' | '))
await b.close()
process.exit(summary() ? 1 : 0)
