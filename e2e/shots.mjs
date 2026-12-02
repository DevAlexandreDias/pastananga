// Capturas para revisão visual. Uso: node e2e/shots.mjs <rota> <largura> <altura> <nome> [scrollY|full] [acao]
import { chromium } from '@playwright/test'
const [, , rota = '/', w = '1440', h = '900', nome = 'tela', modo = '0', acao = ''] = process.argv
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const page = await browser.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 })
const cores = ['#6f8a8f', '#9aa79f', '#b9ab92', '#58707a', '#8c9aa0', '#a39783', '#7d8f86']
// o sandbox não acessa o CDN do Unsplash: substitui por placeholders com gradiente
await page.route('https://images.unsplash.com/**', (r) => {
  const id = r.request().url().split('/').pop()
  const n = [...id].reduce((a, c) => a + c.charCodeAt(0), 0)
  const c1 = cores[n % cores.length], c2 = cores[(n + 3) % cores.length]
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1100"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/><g stroke="#fff" stroke-opacity=".25" fill="none">${Array.from({length:9},(_,k)=>`<rect x="${120+k*150}" y="${900-(200+k*60)}" width="110" height="${200+k*60}"/>`).join('')}</g></svg>`
  r.fulfill({ status: 200, contentType: 'image/svg+xml', body: svg })
})
const erros = []
page.on('pageerror', (e) => erros.push(e.message))
page.on('console', (m) => m.type() === 'error' && erros.push(m.text()))
await page.addInitScript(() => sessionStorage.setItem('prumar:intro-vista', '1'))
await page.goto('http://localhost:4173' + rota, { waitUntil: 'networkidle' })
await page.waitForTimeout(600)
if (acao) { await eval(`(async () => { ${acao} })()`); await page.waitForTimeout(700) }
if (modo === 'full') {
  // rola até o fim para disparar lazy loading e animações
  const alt = await page.evaluate(() => document.body.scrollHeight)
  for (let y = 0; y < alt; y += 600) { await page.evaluate((y) => window.scrollTo(0, y), y); await page.waitForTimeout(60) }
  await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(400)
  await page.screenshot({ path: `e2e/screens/${nome}.png`, fullPage: true })
} else {
  if (isNaN(+modo)) {
    const [sel, extra = '0'] = modo.split('+')
    await page.evaluate(([sel, extra]) => { const el = document.querySelector(sel); window.scrollTo(0, el.getBoundingClientRect().top + scrollY + +extra) }, [sel, extra])
  } else await page.evaluate((y) => window.scrollTo(0, y), +modo)
  await page.waitForTimeout(1200)
  await page.screenshot({ path: `e2e/screens/${nome}.png` })
}
const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
console.log(JSON.stringify({ nome, overflow, erros }))
await browser.close()
