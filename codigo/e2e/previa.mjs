// Testa a prévia em arquivo único aberta direto do disco (file://), com rotas por hash.
import { chromium } from '@playwright/test'
import { resolve } from 'node:path'
const URL = 'file://' + resolve('dist-previa/index.html')
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 } })
await ctx.route('https://images.unsplash.com/**', (r) => r.fulfill({ status: 200, contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><rect width="10" height="10" fill="#789"/></svg>' }))
const p = await ctx.newPage()
const erros = []
p.on('pageerror', (e) => erros.push(e.message))
const passo = async (nome, fn) => { try { await fn(); console.log('OK  ', nome) } catch (e) { console.log('FALHA', nome, e.message.split('\n')[0]); erros.push(nome) } }
await passo('home abre com hero', async () => { await p.goto(URL); await p.getByRole('heading', { name: /Seu próximo capítulo/ }).waitFor() })
await passo('pular para o conteúdo não troca a rota', async () => {
  await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(300)
  if (!p.url().endsWith('index.html') && !p.url().endsWith('#/')) throw new Error('url mudou: ' + p.url())
})
await passo('busca guiada pelo botão do hero', async () => {
  await p.getByRole('link', { name: 'Encontrar meu imóvel' }).click()
  await p.getByRole('tab', { name: /Encontre seu lugar/, selected: true }).waitFor()
})
await passo('catálogo e filtros', async () => {
  await p.goto(URL + '#/imoveis?bairro=tambau')
  await p.getByRole('heading', { name: 'Imóveis em Tambaú' }).waitFor()
  await p.getByRole('button', { name: 'Remover filtro Tambaú' }).click()
  await p.getByText('15 imóveis encontrados').waitFor()
})
await passo('imóvel e agendamento', async () => {
  await p.getByRole('link', { name: 'Altiplano Vista' }).first().click()
  await p.getByRole('heading', { name: 'Altiplano Vista' }).waitFor()
  await p.getByRole('button', { name: 'Agendar visita' }).first().click()
  await p.getByRole('dialog').getByText('Seus dados de contato').waitFor()
  await p.keyboard.press('Escape')
})
await passo('painel e proposta', async () => {
  await p.goto(URL + '#/painel'); await p.getByRole('heading', { name: 'Painel comercial' }).waitFor()
  await p.goto(URL + '#/proposta-kodex'); await p.getByRole('heading', { name: /PruMar \+ KODEX/ }).waitFor()
})
await passo('assistente', async () => {
  await p.goto(URL + '#/imoveis')
  await p.getByRole('button', { name: /Assistente/ }).click()
  await p.getByRole('dialog', { name: 'Assistente PruMar' }).getByRole('button', { name: 'Investir' }).click()
  await p.getByText('Que estilo de imóvel combina com você?').waitFor()
})
console.log(erros.length ? 'ERROS: ' + erros.join(' | ') : 'prévia ok, sem erros')
await browser.close()
