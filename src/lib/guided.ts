import type { BairroSlug, Imovel, TipoImovel } from '../data/types'
import { bairroLabel, tipoLabel } from './labels'
import { dentroDaFaixa, faixaPorId } from './catalogo'

/**
 * "Encontre seu lugar": correspondência por regras transparentes, sem IA.
 * Cada critério é verificado e explicado ao visitante.
 */

export type Objetivo = 'morar' | 'investir' | 'alugar'
export type Indispensavel = 'vista-mar' | 'varanda' | 'lazer' | 'duas-vagas' | 'perto-praia' | 'boa-localizacao'

export interface RespostasGuiadas {
  objetivo?: Objetivo
  tipo?: TipoImovel | 'qualquer'
  regiao?: BairroSlug | 'indeciso'
  faixa?: string
  indispensaveis: Indispensavel[]
}

export const indispensavelLabel: Record<Indispensavel, string> = {
  'vista-mar': 'Vista para o mar',
  varanda: 'Varanda',
  lazer: 'Área de lazer',
  'duas-vagas': 'Duas ou mais vagas',
  'perto-praia': 'Proximidade da praia',
  'boa-localizacao': 'Boa localização',
}

export const objetivoLabel: Record<Objetivo, string> = { morar: 'Morar', investir: 'Investir', alugar: 'Alugar' }

export interface Resultado {
  imovel: Imovel
  atende: string[]
  naoAtende: string[]
  pontos: number
}

function atendeIndispensavel(i: Imovel, x: Indispensavel) {
  if (x === 'duas-vagas') return i.vagas >= 2
  if (x === 'boa-localizacao') return i.caracteristicas.includes('boa-localizacao') || i.caracteristicas.includes('perto-praia')
  return i.caracteristicas.includes(x)
}

export function avaliar(i: Imovel, r: RespostasGuiadas): Resultado {
  const atende: string[] = []
  const naoAtende: string[] = []
  let pontos = 0
  const check = (ok: boolean, rotulo: string, peso = 1) => {
    if (ok) {
      atende.push(rotulo)
      pontos += peso
    } else naoAtende.push(rotulo)
  }

  if (r.objetivo === 'alugar') check(i.finalidade === 'aluguel', 'Disponível para aluguel', 3)
  if (r.objetivo === 'morar') check(i.finalidade === 'venda' && i.tipo !== 'comercial', 'À venda para morar', 3)
  if (r.objetivo === 'investir') {
    check(i.finalidade === 'venda', 'À venda', 3)
    if (i.perfilInvestidor) pontos += 1 // preferência, não exigência
  }
  if (r.tipo && r.tipo !== 'qualquer') check(i.tipo === r.tipo, tipoLabel[r.tipo], 2)
  if (r.regiao && r.regiao !== 'indeciso') check(i.bairro === r.regiao, bairroLabel[r.regiao], 2)
  const faixa = faixaPorId(r.faixa)
  if (faixa) check(dentroDaFaixa(i, faixa), faixa.label, 2)
  r.indispensaveis.forEach((x) => check(atendeIndispensavel(i, x), indispensavelLabel[x], 1))
  return { imovel: i, atende, naoAtende, pontos }
}

/** Retorna imóveis que atendem tudo; se não houver, os mais próximos (com o que falta). */
export function combinar(lista: Imovel[], r: RespostasGuiadas) {
  const avaliados = lista.map((i) => avaliar(i, r)).sort((a, b) => b.pontos - a.pontos || a.naoAtende.length - b.naoAtende.length)
  const exatos = avaliados.filter((x) => x.naoAtende.length === 0)
  if (exatos.length) return { exatos, proximos: [] as Resultado[] }
  return { exatos, proximos: avaliados.filter((x) => x.naoAtende.length <= 2 && x.pontos > 0).slice(0, 3) }
}
