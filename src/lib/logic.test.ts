import { describe, expect, it } from 'vitest'
import { imoveis } from '../data/properties'
import { chipsAtivos, escreverFiltros, filtrar, filtrosVazios, lerFiltros, ordenar } from './catalogo'
import { combinar } from './guided'
import { mensagemVisita, linkWhatsApp } from './whatsapp'
import { validarEmail, validarNome, validarWhatsApp, validarData } from './validation'
import { extrairValor, interpretar, LocalRuleEngine } from './assistant/engine'
import { isoHoje, mascaraTelefone, normalizar } from './format'

describe('catálogo', () => {
  it('lê e escreve filtros pela URL, descartando valores inválidos', () => {
    const p = new URLSearchParams('finalidade=venda&bairro=tambau,xpto&tipo=studio&quartos=abc&codigo=<script>')
    const f = lerFiltros(p)
    expect(f.finalidade).toBe('venda')
    expect(f.bairros).toEqual(['tambau'])
    expect(f.tipos).toEqual(['studio'])
    expect(f.quartos).toBeUndefined()
    expect(f.codigo).toBe('script')
    expect(escreverFiltros(f).toString()).toContain('bairro=tambau')
  })

  it('filtra por bairro, tipo, área e código e remove filtros individualmente', () => {
    const f = { ...filtrosVazios(), bairros: ['cabo-branco' as const], areaMin: 100 }
    const r = filtrar(imoveis, f)
    expect(r.length).toBeGreaterThan(0)
    expect(r.every((i) => i.bairro === 'cabo-branco' && i.area >= 100)).toBe(true)
    expect(filtrar(imoveis, { ...filtrosVazios(), codigo: '1042' }).map((i) => i.codigo)).toEqual(['PM-1042'])
    const chips = chipsAtivos(f)
    expect(chips).toHaveLength(2)
    expect(chips[0].remover(f).bairros).toEqual([])
  })

  it('retorna vazio quando nada atende', () => {
    expect(filtrar(imoveis, { ...filtrosVazios(), tipos: ['comercial'], bairros: ['bessa'] })).toEqual([])
  })

  it('ordena por valor deixando "sob consulta" no fim', () => {
    const r = ordenar(imoveis.filter((i) => i.finalidade === 'venda'), 'menor-valor')
    expect(r[0].preco).toBeLessThanOrEqual(r[1].preco ?? Infinity)
    expect(r.at(-1)?.preco).toBeNull()
  })
})

describe('busca guiada', () => {
  it('encontra imóveis exatos ou os mais próximos com explicação', () => {
    const exato = combinar(imoveis, { objetivo: 'investir', tipo: 'studio', regiao: 'tambau', faixa: 'v-600', indispensaveis: [] })
    expect(exato.exatos.map((r) => r.imovel.codigo)).toContain('PM-1078')
    const proximo = combinar(imoveis, { objetivo: 'morar', tipo: 'casa', regiao: 'tambau', faixa: 'v-600', indispensaveis: ['vista-mar'] })
    expect(proximo.exatos).toHaveLength(0)
    proximo.proximos.forEach((r) => expect(r.naoAtende.length).toBeGreaterThan(0))
  })
})

describe('WhatsApp e validação', () => {
  it('monta a mensagem no formato combinado e codifica o link', () => {
    const msg = mensagemVisita({
      nome: 'Ana',
      imovelNome: "Residencial Linha d'Água",
      codigo: 'PM-1042',
      bairro: 'cabo-branco',
      faixa: 'R$ 1 a 2 milhões',
      turno: 'manha',
      data: '2026-12-10',
      modalidade: 'presencial',
    })
    expect(msg).toContain('referência PM-1042, localizado em Cabo Branco')
    expect(msg).toContain('turno da manhã, no dia 10/12/2026')
    const link = linkWhatsApp(msg)
    expect(link.startsWith('https://wa.me/5583999095422?text=')).toBe(true)
    expect(link).not.toContain(' ')
  })

  it('valida campos com mensagens específicas', () => {
    expect(validarNome('Jo')).toBeTruthy()
    expect(validarNome('Ana Lúcia')).toBeUndefined()
    expect(validarWhatsApp('(83) 99999-9999')).toBeUndefined()
    expect(validarWhatsApp('(83) 89999-9999')).toBeTruthy()
    expect(validarWhatsApp('123')).toBeTruthy()
    expect(validarEmail('')).toBeUndefined()
    expect(validarEmail('a@b')).toBeTruthy()
    expect(validarData(isoHoje(0))).toBeTruthy()
    expect(validarData(isoHoje(2))).toBeUndefined()
    expect(mascaraTelefone('83999095422')).toBe('(83) 99909-5422')
    expect(normalizar('Manaíra')).toBe('manaira')
  })
})

describe('Assistente PruMar (regras locais)', () => {
  it('entende valores escritos de formas diferentes', () => {
    expect(extrairValor('até 800 mil')).toBe(800000)
    expect(extrairValor('1,5 milhão')).toBe(1500000)
    expect(extrairValor('R$ 950.000')).toBe(950000)
    expect(extrairValor('3 quartos até 5 mil por mês')).toBe(5000)
    expect(extrairValor('2 quartos')).toBeUndefined()
  })

  it('segue o roteiro do exemplo do briefing', async () => {
    const motor = new LocalRuleEngine()
    const a = await motor.responder({ texto: 'Estou procurando um apartamento perto da praia para investir.' }, {})
    expect(a.ctx).toMatchObject({ objetivo: 'investir', tipo: 'apartamento', pertoPraia: true })
    expect(a.resposta.texto).toBe('Você prefere Tambaú, Cabo Branco ou deseja explorar outras regiões?')
    const b = await motor.responder({ texto: 'Tambaú' }, a.ctx)
    expect(b.resposta.texto).toBe('Ótimo. Qual faixa de investimento você pretende considerar?')
    const c = await motor.responder({ opcao: b.resposta.opcoes![0].valor }, b.ctx)
    expect(c.resposta.oferecerCorretor).toBe(true)
  })

  it('não inventa respostas para o que não entende', async () => {
    const r = await new LocalRuleEngine().responder({ texto: 'qual a previsão do tempo?' }, {})
    expect(r.resposta.texto).toMatch(/Não consegui entender/)
    expect(interpretar('quero falar sobre futebol', {})).toEqual({})
  })
})
