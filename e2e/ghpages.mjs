// Simula usuario.github.io/<repo>/ para conferir rotas profundas, recarga e troca de nome do repositório.
import { chromium } from '@playwright/test'
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--host-resolver-rules=MAP devalexandredias.github.io 127.0.0.1', '--ignore-certificate-errors'] })
for (const repo of ['pastananga', 'prumar']) {
  const p = await b.newPage({ viewport: { width: 1280, height: 860 } })
  const erros = []
  p.on('pageerror', (e) => erros.push(e.message))
  await p.route('https://images.unsplash.com/**', (r) => r.fulfill({ status: 200, contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg"/>' }))
  const base = `http://devalexandredias.github.io/${repo}`
  const ok = []
  try {
    await p.goto(base + '/'); await p.getByRole('heading', { name: /Seu próximo capítulo/ }).waitFor(); ok.push('home')
    await p.getByRole('link', { name: 'Explorar imóveis' }).click(); await p.waitForURL(`${base}/imoveis`); ok.push('navegação')
    await p.goto(base + '/imovel/PM-1042?agendar=1'); await p.getByText('Seus dados de contato').waitFor(); ok.push('rota profunda com query')
    if (!p.url().endsWith(`/${repo}/imovel/PM-1042?agendar=1`)) throw new Error('url final: ' + p.url())
    await p.goto(base + '/imoveis?bairro=tambau&tipo=studio'); await p.getByRole('button', { name: 'Remover filtro Studio' }).waitFor(); ok.push('filtros com & na URL')
    await p.reload(); await p.getByRole('button', { name: 'Remover filtro Tambaú' }).waitFor(); ok.push('recarregar')
    await p.goto(base + '/painel'); await p.getByRole('heading', { name: 'Painel comercial' }).waitFor(); ok.push('painel')
    await p.goto(base + '/nao-existe'); await p.getByRole('heading', { name: 'Este endereço não existe.' }).waitFor(); ok.push('404')
  } catch (e) { ok.push('FALHA: ' + e.message.split('\n')[0]) }
  console.log(repo, ok.join(', '), erros)
  await p.close()
}
await b.close()
