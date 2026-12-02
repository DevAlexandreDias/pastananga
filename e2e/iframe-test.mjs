// Prévia dentro de visualizadores embutidos (srcdoc e blob), como no painel lateral.
import { chromium } from '@playwright/test'
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
for (const h of ['srcdoc', 'srcdoc2', 'blob']) {
  const p = await b.newPage({ viewport: { width: 1200, height: 800 } })
  const erros = []
  p.on('pageerror', (e) => erros.push(e.message.slice(0, 200)))
  p.on('console', (m) => m.type() === 'error' && !/Failed to load resource/.test(m.text()) && erros.push(m.text().slice(0, 200)))
  await p.goto(`http://localhost:8765/${h}.html`)
  await p.waitForTimeout(3000)
  const f = p.frames()[1]
  let res = ''
  try {
    await f.getByRole('heading', { name: /Seu próximo capítulo/ }).waitFor({ timeout: 5000 })
    await f.getByRole('link', { name: 'Explorar imóveis' }).click()
    await f.getByText(/imóveis encontrados/).waitFor({ timeout: 5000 })
    await f.getByRole('link', { name: 'Altiplano Vista' }).first().click()
    await f.getByRole('button', { name: 'Agendar visita' }).first().click()
    await f.getByText('Seus dados de contato').waitFor({ timeout: 5000 })
    res = 'navegação ok'
  } catch (e) { res = 'FALHA ' + e.message.split('\n')[0] }
  console.log(h, res, erros.slice(0, 4))
  await p.close()
}
await b.close()
