// Mede margens laterais, alvos de toque e textos cortados em várias larguras.
import { chromium } from '@playwright/test'
const rotas = (process.argv[2] ?? '/,/imoveis,/imoveis?visao=lista,/imovel/PM-1057,/favoritos,/comparar,/sobre,/atendimento,/painel,/proposta-kodex').split(',')
const larguras = (process.argv[3] ?? '360,768,1024,1440').split(',').map(Number)
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
for (const w of larguras) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 } })
  await ctx.addInitScript(() => {
    sessionStorage.setItem('prumar:intro-vista', '1')
    localStorage.setItem('prumar:favoritos', JSON.stringify(['PM-1042', 'PM-1078']))
    localStorage.setItem('prumar:comparar', JSON.stringify(['PM-1042', 'PM-1078']))
  })
  const page = await ctx.newPage()
  await page.route('https://images.unsplash.com/**', (r) => r.fulfill({ status: 200, contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><rect width="10" height="10" fill="#789"/></svg>' }))
  for (const rota of rotas) {
    await page.goto('http://localhost:4173' + rota, { waitUntil: 'networkidle' })
    await page.waitForTimeout(500)
    const r = await page.evaluate(async () => {
      const alt = document.body.scrollHeight
      for (let y = 0; y < alt; y += 700) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 30)) }
      window.scrollTo(0, 0)
      const vw = document.documentElement.clientWidth
      const logo = document.querySelector('header a[href="/"]').getBoundingClientRect().left
      const emScroller = (el) => { for (let p = el.parentElement; p; p = p.parentElement) { const s = getComputedStyle(p); if (/(auto|scroll)/.test(s.overflowX) || p.tagName === 'DIALOG') return true } return false }
      const nome = (el) => (el.getAttribute('aria-label') || el.textContent || el.getAttribute('alt') || el.tagName).trim().replace(/\s+/g, ' ').slice(0, 40)
      const secao = (el) => { const s = el.closest('section,aside,footer,header,nav,form,table'); return s ? (s.getAttribute('aria-label') || s.getAttribute('aria-labelledby') || s.id || s.tagName.toLowerCase()) : 'main' }
      const bordas = [], alvos = [], cortes = []
      for (const el of document.querySelectorAll('main *, footer *')) {
        const cs = getComputedStyle(el)
        if (cs.visibility === 'hidden' || cs.display === 'none' || el.closest('[hidden],.sr-only,[aria-hidden=true]')) continue
        const b = el.getBoundingClientRect()
        if (b.width === 0 || b.height === 0) continue
        const temTexto = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())
        const interativo = el.matches('a,button,input,select,textarea,label[for]')
        if ((temTexto || interativo || el.tagName === 'IMG') && b.width < vw - 4 && !emScroller(el)) {
          if (b.left < Math.min(logo, 16) - 1 || b.right > vw - Math.min(logo, 16) + 1) bordas.push(`${secao(el)} > ${el.tagName.toLowerCase()} "${nome(el)}" [${Math.round(b.left)}..${Math.round(vw - b.right)}]`)
        }
        if (interativo && !el.matches('label') && (b.width < 24 || b.height < 24) && !el.closest('p,li > p')) alvos.push(`${secao(el)} > "${nome(el)}" ${Math.round(b.width)}x${Math.round(b.height)}`)
        if (temTexto && el.scrollWidth > el.clientWidth + 1 && !/(auto|scroll|hidden)/.test(cs.overflowX) === false && cs.textOverflow !== 'ellipsis' && el.clientWidth > 0) cortes.push(`${secao(el)} > "${nome(el)}"`)
      }
      return { vw, logo: Math.round(logo), overflow: document.documentElement.scrollWidth - vw, bordas: [...new Set(bordas)].slice(0, 12), alvos: [...new Set(alvos)].slice(0, 12), cortes: [...new Set(cortes)].slice(0, 8) }
    })
    const probs = r.bordas.length + r.alvos.length + r.cortes.length + (r.overflow > 0 ? 1 : 0)
    console.log(`\n[${w}] ${rota}  gutter=${r.logo}px overflow=${r.overflow}  ${probs ? '' : 'OK'}`)
    if (r.bordas.length) console.log('  margem:\n    ' + r.bordas.join('\n    '))
    if (r.alvos.length) console.log('  alvo pequeno:\n    ' + r.alvos.join('\n    '))
    if (r.cortes.length) console.log('  texto cortado:\n    ' + r.cortes.join('\n    '))
  }
  await ctx.close()
}
await browser.close()
