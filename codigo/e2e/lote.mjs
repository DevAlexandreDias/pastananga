// Capturas em lote: node e2e/lote.mjs largura "rota|alvo|acao" ...   (alvo: número, seletor ou seletor+offset)
import { chromium } from '@playwright/test'
const [, , w, ...itens] = process.argv
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const ctx = await browser.newContext({ viewport: { width: +w, height: +w < 500 ? 780 : +w < 900 ? 1024 : 860 } })
await ctx.addInitScript(() => sessionStorage.setItem('prumar:intro-vista', '1'))
const cores = ['#6f8a8f', '#9aa79f', '#b9ab92', '#58707a', '#8c9aa0', '#a39783', '#7d8f86']
await ctx.route('https://images.unsplash.com/**', (r) => {
  const id = r.request().url().split('/').pop(); const n = [...id].reduce((a, c) => a + c.charCodeAt(0), 0)
  r.fulfill({ status: 200, contentType: 'image/svg+xml', body: `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1100"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="${cores[n % 7]}"/><stop offset="1" stop-color="${cores[(n + 3) % 7]}"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>` })
})
const page = await ctx.newPage()
let n = 0
for (const item of itens) {
  const [rota, alvo = '0', acao = ''] = item.split('|')
  if (page.url() !== 'http://localhost:4173' + rota) { await page.goto('http://localhost:4173' + rota, { waitUntil: 'networkidle' }); await page.waitForTimeout(400) }
  if (acao) { await eval(`(async () => { ${acao} })()`); await page.waitForTimeout(500) }
  if (isNaN(+alvo)) { const [sel, extra = '0'] = alvo.split('+'); await page.evaluate(([s, e]) => { const el = document.querySelector(s); window.scrollTo(0, el.getBoundingClientRect().top + scrollY + +e) }, [sel, extra]) }
  else await page.evaluate((y) => window.scrollTo(0, y), +alvo)
  await page.waitForTimeout(900)
  await page.screenshot({ path: `e2e/screens/l${w}-${String(++n).padStart(2, '0')}.png` })
}
await browser.close()
