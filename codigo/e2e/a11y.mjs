// Auditoria automática de acessibilidade (axe-core, WCAG 2.2 AA) nas rotas principais.
import { chromium } from '@playwright/test'
import { AxeBuilder } from '@axe-core/playwright'
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const rotas = ['/', '/imoveis', '/imoveis?visao=lista', '/imovel/PM-1078', '/imovel/PM-1042?agendar=1', '/favoritos', '/comparar', '/sobre', '/atendimento', '/painel', '/proposta-kodex', '/x404']
let total = 0
for (const r of rotas) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } })
  const page = await ctx.newPage()
  await page.route('https://images.unsplash.com/**', (x) => x.fulfill({ status: 200, contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><rect width="10" height="10" fill="#555"/></svg>' }))
  await page.addInitScript(() => sessionStorage.setItem('prumar:intro-vista', '1'))
  await page.goto('http://localhost:4173' + r, { waitUntil: 'networkidle' })
  await page.waitForTimeout(800)
  const res = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
  total += res.violations.length
  console.log(`${r}: ${res.violations.length ? res.violations.map((v) => `${v.id}(${v.nodes.length}) ${v.nodes.slice(0, 2).map((n) => n.target.join(' ') + ' :: ' + (n.failureSummary || '').split('\n')[1]).join(' | ')}`).join('\n   ') : 'sem violações'}`)
  await ctx.close()
}
console.log('violações:', total)
await browser.close()
