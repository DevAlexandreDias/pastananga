import type { BairroSlug, Imovel, TipoImovel } from '../../data/types'
import { imoveis } from '../../data/properties'
import { bairroLabel, tipoLabel } from '../labels'
import { normalizar } from '../format'
import { faixas, faixaPorId } from '../catalogo'
import { combinar, type Objetivo } from '../guided'

/**
 * Assistente PruMar: fluxo guiado por regras locais.
 *
 * Não é um modelo de linguagem. O `LocalRuleEngine` reconhece palavras-chave
 * (objetivo, tipo, bairro, valores) e pergunta o que falta. A interface
 * `AssistantEngine` permite trocar o motor no futuro por um serviço com LLM,
 * chamado SEMPRE por um endpoint do servidor da PruMar (a chave da API nunca
 * fica no navegador), com a busca no catálogo exposta como ferramenta e
 * limites de uso por visitante. O atendimento humano continua disponível em
 * todas as etapas, independentemente do motor.
 */

export interface Opcao {
  label: string
  valor: string
}

export interface Contexto {
  objetivo?: Objetivo
  tipo?: TipoImovel | 'qualquer'
  bairro?: BairroSlug | 'qualquer'
  faixa?: string
  pertoPraia?: boolean
  aguardando?: 'objetivo' | 'tipo' | 'bairro' | 'bairro-outros' | 'faixa' | 'fim'
}

export interface Resposta {
  texto: string
  opcoes?: Opcao[]
  imoveis?: Imovel[]
  oferecerCorretor?: boolean
}

export interface AssistantEngine {
  responder(entrada: { texto?: string; opcao?: string }, ctx: Contexto): Promise<{ ctx: Contexto; resposta: Resposta }>
}

/* ---------- Reconhecimento de intenção (local) ---------- */

const termosTipo: [RegExp, TipoImovel][] = [
  [/\bcobertura/, 'cobertura'],
  [/\b(studio|estudio|kitnet|flat|loft)/, 'studio'],
  [/\b(sala comercial|loja|escritorio|ponto comercial|comercial|consultorio)/, 'comercial'],
  [/\b(casa|sobrado)/, 'casa'],
  [/\b(apartamento|apto|ape\b|ap\b)/, 'apartamento'],
]
const termosBairro: [RegExp, BairroSlug][] = [
  [/tambau/, 'tambau'],
  [/cabo branco/, 'cabo-branco'],
  [/manaira/, 'manaira'],
  [/bessa/, 'bessa'],
  [/altiplano/, 'altiplano'],
]

/** "800 mil", "1,5 milhão", "1.2 mi", "R$ 950.000", "5 mil por mês" -> número */
export function extrairValor(texto: string): number | undefined {
  const t = normalizar(texto).slice(0, 300)
  for (const m of t.matchAll(/(\d+(?:[.,]\d+)*)\s*(milhoes|milhao|mi\b|mil\b|k\b)?/g)) {
    let bruto = m[1]
    const mult = m[2]?.startsWith('mi') && m[2] !== 'mil' ? 1_000_000 : m[2] === 'mil' || m[2] === 'k' ? 1000 : 1
    if (mult === 1) bruto = bruto.replace(/[.,]/g, '')
    else bruto = bruto.replace(/\.(?=\d{3}\b)/g, '').replace(',', '.')
    const n = Number.parseFloat(bruto) * mult
    if (Number.isFinite(n) && n >= 500) return n
  }
  return undefined
}

export function interpretar(texto: string, ctx: Contexto): Contexto {
  const t = normalizar(texto)
  const novo: Contexto = { ...ctx }
  if (/\b(investir|investimento|renda|rentabil)/.test(t)) novo.objetivo = 'investir'
  else if (/\b(alugar|aluguel|locacao|alugo)/.test(t)) novo.objetivo = 'alugar'
  else if (/\b(morar|moradia|mudar|familia|comprar|compra)/.test(t)) novo.objetivo = 'morar'
  for (const [re, tipo] of termosTipo) if (re.test(t)) { novo.tipo = tipo; break }
  for (const [re, b] of termosBairro) if (re.test(t)) { novo.bairro = b; break }
  if (/\b(tanto faz|qualquer|nao sei|ainda nao decidi|indiferente)/.test(t) && ctx.aguardando?.startsWith('bairro')) novo.bairro = 'qualquer'
  if (/\b(praia|mar|orla|beira)/.test(t)) novo.pertoPraia = true
  const valor = extrairValor(t)
  if (valor) {
    const finalidade = novo.objetivo === 'alugar' || valor < 30000 ? 'aluguel' : 'venda'
    if (finalidade === 'aluguel') novo.objetivo = 'alugar'
    const candidatas = faixas.filter((f) => f.finalidade === finalidade)
    const faixa = candidatas.find((f) => (f.min ?? 0) <= valor && valor <= (f.max ?? Infinity)) ?? candidatas.at(-1)
    novo.faixa = faixa?.id
  }
  return novo
}

/* ---------- Diálogo ---------- */

const opcoesObjetivo: Opcao[] = [
  { label: 'Morar', valor: 'objetivo:morar' },
  { label: 'Investir', valor: 'objetivo:investir' },
  { label: 'Alugar', valor: 'objetivo:alugar' },
]
const opcoesTipo: Opcao[] = [
  ...(['apartamento', 'casa', 'studio', 'cobertura', 'comercial'] as TipoImovel[]).map((t) => ({ label: tipoLabel[t], valor: `tipo:${t}` })),
  { label: 'Tanto faz', valor: 'tipo:qualquer' },
]
const opcoesFaixa = (ctx: Contexto): Opcao[] =>
  faixas
    .filter((f) => f.finalidade === (ctx.objetivo === 'alugar' ? 'aluguel' : 'venda'))
    .map((f) => ({ label: f.label, valor: `faixa:${f.id}` }))

function aplicarOpcao(valor: string, ctx: Contexto): Contexto {
  const [chave, v] = valor.split(':')
  switch (chave) {
    case 'objetivo':
      return { ...ctx, objetivo: v as Objetivo, faixa: undefined }
    case 'tipo':
      return { ...ctx, tipo: v as Contexto['tipo'] }
    case 'bairro':
      if (v === 'outros') return { ...ctx, aguardando: 'bairro-outros' }
      return { ...ctx, bairro: v as Contexto['bairro'] }
    case 'faixa':
      return { ...ctx, faixa: faixaPorId(v)?.id }
    default:
      return ctx
  }
}

function proximaPergunta(ctx: Contexto): { ctx: Contexto; resposta: Resposta } {
  if (ctx.aguardando === 'bairro-outros' && !ctx.bairro) {
    return {
      ctx,
      resposta: {
        texto: 'Estas são outras regiões que a PruMar atende no catálogo de demonstração:',
        opcoes: [
          ...(['manaira', 'bessa', 'altiplano'] as BairroSlug[]).map((b) => ({ label: bairroLabel[b], valor: `bairro:${b}` })),
          { label: 'Ainda não decidi', valor: 'bairro:qualquer' },
        ],
      },
    }
  }
  if (!ctx.objetivo)
    return { ctx: { ...ctx, aguardando: 'objetivo' }, resposta: { texto: 'Para começar: você procura um imóvel para morar, investir ou alugar?', opcoes: opcoesObjetivo } }
  if (!ctx.tipo)
    return { ctx: { ...ctx, aguardando: 'tipo' }, resposta: { texto: 'Que estilo de imóvel combina com você?', opcoes: opcoesTipo } }
  if (!ctx.bairro)
    return {
      ctx: { ...ctx, aguardando: 'bairro' },
      resposta: {
        texto: ctx.pertoPraia
          ? 'Você prefere Tambaú, Cabo Branco ou deseja explorar outras regiões?'
          : 'Tem um bairro preferido? Posso mostrar opções em qualquer região.',
        opcoes: [
          { label: 'Tambaú', valor: 'bairro:tambau' },
          { label: 'Cabo Branco', valor: 'bairro:cabo-branco' },
          { label: 'Outras regiões', valor: 'bairro:outros' },
        ],
      },
    }
  if (!ctx.faixa)
    return {
      ctx: { ...ctx, aguardando: 'faixa' },
      resposta: { texto: 'Ótimo. Qual faixa de investimento você pretende considerar?', opcoes: opcoesFaixa(ctx) },
    }
  return { ctx: { ...ctx, aguardando: 'fim' }, resposta: resultado(ctx) }
}

function resultado(ctx: Contexto): Resposta {
  const { exatos, proximos } = combinar(imoveis, {
    objetivo: ctx.objetivo,
    tipo: ctx.tipo,
    regiao: ctx.bairro === 'qualquer' ? 'indeciso' : ctx.bairro,
    faixa: ctx.faixa,
    indispensaveis: ctx.pertoPraia ? ['perto-praia'] : [],
  })
  const lista = (exatos.length ? exatos : proximos).map((r) => r.imovel).slice(0, 3)
  if (!lista.length)
    return {
      texto: 'Não encontrei imóveis no catálogo de demonstração com esses critérios. Um corretor pode procurar opções fora do site para você.',
      opcoes: [{ label: 'Recomeçar a busca', valor: 'reiniciar' }],
      oferecerCorretor: true,
    }
  return {
    texto: exatos.length
      ? `Encontrei ${exatos.length === 1 ? '1 imóvel compatível' : `${exatos.length} imóveis compatíveis`}. Você pode agendar uma visita ou falar com um corretor.`
      : 'Nenhum imóvel atende a todos os critérios, mas estes chegam perto:',
    imoveis: lista,
    opcoes: [{ label: 'Recomeçar a busca', valor: 'reiniciar' }],
    oferecerCorretor: true,
  }
}

export class LocalRuleEngine implements AssistantEngine {
  async responder(entrada: { texto?: string; opcao?: string }, ctx: Contexto) {
    if (entrada.opcao === 'reiniciar') return proximaPergunta({})
    let novo = ctx
    if (entrada.opcao) novo = aplicarOpcao(entrada.opcao, ctx)
    else if (entrada.texto) {
      const t = normalizar(entrada.texto)
      if (/\b(corretor|atendente|humano|pessoa|whatsapp|ligar|telefone)/.test(t))
        return {
          ctx,
          resposta: { texto: 'Claro. Um corretor da PruMar pode continuar o atendimento pelo WhatsApp, com o que você já me contou.', oferecerCorretor: true },
        }
      novo = interpretar(entrada.texto, ctx)
      const entendeu = JSON.stringify({ ...novo, aguardando: undefined }) !== JSON.stringify({ ...ctx, aguardando: undefined })
      if (!entendeu)
        return {
          ctx,
          resposta: {
            texto: 'Não consegui entender. Posso buscar por objetivo, tipo de imóvel, bairro e faixa de valor, ou chamar um corretor. Escolha uma opção abaixo ou escreva, por exemplo, "apartamento em Tambaú até 800 mil".',
            opcoes: proximaPergunta(ctx).resposta.opcoes,
            oferecerCorretor: true,
          },
        }
    }
    return proximaPergunta(novo)
  }
}

export const criarMotorAssistente = (): AssistantEngine => new LocalRuleEngine()

/** Resumo legível do que o visitante já informou (usado na mensagem ao corretor). */
export function resumoContexto(ctx: Contexto) {
  const partes: string[] = []
  if (ctx.objetivo) partes.push(`objetivo: ${ctx.objetivo}`)
  if (ctx.tipo && ctx.tipo !== 'qualquer') partes.push(`tipo: ${tipoLabel[ctx.tipo].toLowerCase()}`)
  if (ctx.bairro && ctx.bairro !== 'qualquer') partes.push(`bairro: ${bairroLabel[ctx.bairro]}`)
  const f = faixaPorId(ctx.faixa)
  if (f) partes.push(`faixa: ${f.label}`)
  if (ctx.pertoPraia) partes.push('perto da praia')
  return partes.length ? `Procuro ${partes.join(', ')}.` : ''
}
