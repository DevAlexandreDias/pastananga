import { chromium } from '@playwright/test'
import { resolve } from 'node:path'
const URL = 'file://' + resolve('dist-previa/index.html')
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const shots = [['', 0, 1440], ['', 'destaques-titulo', 1440], ['', 'bairros-titulo', 1440], ['#/imoveis', 0, 1440], ['#/imovel/PM-1057', 0, 1440], ['#/imovel/PM-1057', 'diferenciais', 1440], ['', 0, 390], ['#/imoveis', 300, 390]]
let n = 0
for (const [rota, alvo, w] of shots) {
  const p = await b.newPage({ viewport: { width: w, height: w > 500 ? 860 : 780 } })
  await p.addInitScript(() => sessionStorage.setItem('prumar:intro-vista', '1'))
  await p.goto(URL + rota); await p.waitForTimeout(800)
  if (typeof alvo === 'string') await p.evaluate((id) => window.scrollTo(0, document.getElementById(id).getBoundingClientRect().top + scrollY - 90), alvo)
  else await p.evaluate((y) => window.scrollTo(0, y), alvo)
  await p.waitForTimeout(1000)
  await p.screenshot({ path: `e2e/screens/pv-${++n}.png` }); await p.close()
}
await b.close()
