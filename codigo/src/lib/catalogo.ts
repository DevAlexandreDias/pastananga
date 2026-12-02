import type { BairroSlug, Caracteristica, Finalidade, Imovel, TipoImovel } from '../data/types'
import { bairroLabel, caracteristicaLabel, tipoLabel } from './labels'
import { moeda, normalizar } from './format'

/**
 * Camada de catálogo: hoje filtra dados locais; na implantação, `buscarImoveis`
 * passa a consultar a API que espelha o sistema da PruMar, mantendo a mesma
 * assinatura (filtros serializados na URL, resultado tipado).
 */

export type Ordem = 'relevancia' | 'menor-valor' | 'maior-valor' | 'maior-area'

export interface Filtros {
  finalidade?: Finalidade
  bairros: BairroSlug[]
  tipos: TipoImovel[]
  faixa?: string
  quartos?: number
  areaMin?: number
  areaMax?: number
  codigo?: string
  empreendimentos?: boolean
  investidor?: boolean
  caracteristicas: Caracteristica[]
}

export const filtrosVazios = (): Filtros => ({ bairros: [], tipos: [], caracteristicas: [] })

export interface Faixa {
  id: string
  label: string
  min?: number
  max?: number
  finalidade: Finalidade
}

export const faixas: Faixa[] = [
  { id: 'v-600', label: 'Até R$ 600 mil', max: 600000, finalidade: 'venda' },
  { id: 'v-600-1m', label: 'R$ 600 mil a R$ 1 milhão', min: 600000, max: 1000000, finalidade: 'venda' },
  { id: 'v-1m-2m', label: 'R$ 1 a 2 milhões', min: 1000000, max: 2000000, finalidade: 'venda' },
  { id: 'v-2m', label: 'Acima de R$ 2 milhões', min: 2000000, finalidade: 'venda' },
  { id: 'a-4k', label: 'Até R$ 4 mil/mês', max: 4000, finalidade: 'aluguel' },
  { id: 'a-4k-7k', label: 'R$ 4 mil a R$ 7 mil/mês', min: 4000, max: 7000, finalidade: 'aluguel' },
  { id: 'a-7k', label: 'Acima de R$ 7 mil/mês', min: 7000, finalidade: 'aluguel' },
]
export const faixaPorId = (id?: string) => faixas.find((f) => f.id === id)

export function dentroDaFaixa(i: Imovel, f: Faixa) {
  if (i.finalidade !== f.finalidade) return false
  if (i.preco == null) return f.min != null && f.max == null // "sob consulta" só aparece na faixa mais alta
  if (f.min != null && i.preco < f.min) return false
  if (f.max != null && i.preco > f.max) return false
  return true
}

const BAIRROS: BairroSlug[] = ['tambau', 'cabo-branco', 'manaira', 'bessa', 'altiplano']
const TIPOS: TipoImovel[] = ['apartamento', 'casa', 'studio', 'cobertura', 'comercial']
const CARACS = Object.keys(caracteristicaLabel) as Caracteristica[]

const inteiro = (v: string | null, max = 100000) => {
  if (!v) return undefined
  const n = Number.parseInt(v, 10)
  return Number.isFinite(n) && n >= 0 && n <= max ? n : undefined
}
const lista = <T extends string>(v: string | null, permitidos: T[]) =>
  (v ?? '').split(',').filter((x): x is T => (permitidos as string[]).includes(x))

/** Lê filtros da URL validando cada valor (nunca confia no que vem da query string). */
export function lerFiltros(p: URLSearchParams): Filtros {
  const fin = p.get('finalidade')
  const codigo = (p.get('codigo') ?? '').replace(/[^a-zA-Z0-9-]/g, '').slice(0, 12)
  return {
    finalidade: fin === 'venda' || fin === 'aluguel' ? fin : undefined,
    bairros: lista(p.get('bairro'), BAIRROS),
    tipos: lista(p.get('tipo'), TIPOS),
    faixa: faixaPorId(p.get('faixa') ?? undefined)?.id,
    quartos: inteiro(p.get('quartos'), 10),
    areaMin: inteiro(p.get('areaMin')),
    areaMax: inteiro(p.get('areaMax')),
    codigo: codigo || undefined,
    empreendimentos: p.get('categoria') === 'empreendimento' || undefined,
    investidor: p.get('perfil') === 'investimento' || undefined,
    caracteristicas: lista(p.get('carac'), CARACS),
  }
}

export function escreverFiltros(f: Filtros, ordem?: Ordem, visao?: string): URLSearchParams {
  const p = new URLSearchParams()
  if (f.finalidade) p.set('finalidade', f.finalidade)
  if (f.bairros.length) p.set('bairro', f.bairros.join(','))
  if (f.tipos.length) p.set('tipo', f.tipos.join(','))
  if (f.faixa) p.set('faixa', f.faixa)
  if (f.quartos) p.set('quartos', String(f.quartos))
  if (f.areaMin) p.set('areaMin', String(f.areaMin))
  if (f.areaMax) p.set('areaMax', String(f.areaMax))
  if (f.codigo) p.set('codigo', f.codigo)
  if (f.empreendimentos) p.set('categoria', 'empreendimento')
  if (f.investidor) p.set('perfil', 'investimento')
  if (f.caracteristicas.length) p.set('carac', f.caracteristicas.join(','))
  if (ordem && ordem !== 'relevancia') p.set('ordem', ordem)
  if (visao && visao !== 'grade') p.set('visao', visao)
  return p
}

export function filtrar(lista: Imovel[], f: Filtros): Imovel[] {
  const faixa = faixaPorId(f.faixa)
  const cod = f.codigo ? normalizar(f.codigo).replace(/^pm-?/, '') : ''
  return lista.filter((i) => {
    if (cod && !normalizar(i.codigo).replace(/^pm-?/, '').includes(cod)) return false
    if (f.finalidade && i.finalidade !== f.finalidade) return false
    if (f.bairros.length && !f.bairros.includes(i.bairro)) return false
    if (f.tipos.length && !f.tipos.includes(i.tipo)) return false
    if (faixa && !dentroDaFaixa(i, faixa)) return false
    if (f.quartos && i.quartos < f.quartos) return false
    if (f.areaMin && i.area < f.areaMin) return false
    if (f.areaMax && i.area > f.areaMax) return false
    if (f.empreendimentos && i.categoria !== 'empreendimento') return false
    if (f.investidor && !i.perfilInvestidor) return false
    if (f.caracteristicas.some((c) => !i.caracteristicas.includes(c))) return false
    return true
  })
}

export function ordenar(lista: Imovel[], ordem: Ordem): Imovel[] {
  const l = [...lista]
  const preco = (i: Imovel, nulo: number) => i.preco ?? nulo
  switch (ordem) {
    case 'menor-valor':
      return l.sort((a, b) => preco(a, Infinity) - preco(b, Infinity))
    case 'maior-valor':
      return l.sort((a, b) => preco(b, -Infinity) - preco(a, -Infinity))
    case 'maior-area':
      return l.sort((a, b) => b.area - a.area)
    default:
      return l.sort(
        (a, b) => Number(b.destaque) - Number(a.destaque) || b.atualizadoEm.localeCompare(a.atualizadoEm),
      )
  }
}

export const lerOrdem = (v: string | null): Ordem =>
  v === 'menor-valor' || v === 'maior-valor' || v === 'maior-area' ? v : 'relevancia'

export interface ChipFiltro {
  id: string
  label: string
  remover: (f: Filtros) => Filtros
}

/** Filtros ativos como chips removíveis individualmente. */
export function chipsAtivos(f: Filtros): ChipFiltro[] {
  const chips: ChipFiltro[] = []
  if (f.finalidade)
    chips.push({
      id: 'fin',
      label: f.finalidade === 'venda' ? 'Comprar' : 'Alugar',
      remover: (x) => ({ ...x, finalidade: undefined, faixa: undefined }),
    })
  f.bairros.forEach((b) =>
    chips.push({ id: `b-${b}`, label: bairroLabel[b], remover: (x) => ({ ...x, bairros: x.bairros.filter((y) => y !== b) }) }),
  )
  f.tipos.forEach((t) =>
    chips.push({ id: `t-${t}`, label: tipoLabel[t], remover: (x) => ({ ...x, tipos: x.tipos.filter((y) => y !== t) }) }),
  )
  const faixa = faixaPorId(f.faixa)
  if (faixa) chips.push({ id: 'faixa', label: faixa.label, remover: (x) => ({ ...x, faixa: undefined }) })
  if (f.quartos) chips.push({ id: 'q', label: `${f.quartos}+ quartos`, remover: (x) => ({ ...x, quartos: undefined }) })
  if (f.areaMin) chips.push({ id: 'amin', label: `A partir de ${f.areaMin} m²`, remover: (x) => ({ ...x, areaMin: undefined }) })
  if (f.areaMax) chips.push({ id: 'amax', label: `Até ${f.areaMax} m²`, remover: (x) => ({ ...x, areaMax: undefined }) })
  if (f.codigo) chips.push({ id: 'cod', label: `Código ${f.codigo.toUpperCase()}`, remover: (x) => ({ ...x, codigo: undefined }) })
  if (f.empreendimentos) chips.push({ id: 'emp', label: 'Empreendimentos', remover: (x) => ({ ...x, empreendimentos: undefined }) })
  if (f.investidor) chips.push({ id: 'inv', label: 'Para investir', remover: (x) => ({ ...x, investidor: undefined }) })
  f.caracteristicas.forEach((c) =>
    chips.push({
      id: `c-${c}`,
      label: caracteristicaLabel[c],
      remover: (x) => ({ ...x, caracteristicas: x.caracteristicas.filter((y) => y !== c) }),
    }),
  )
  return chips
}

export const descreverFaixa = (i: Imovel) => {
  if (i.preco == null) return 'Sob consulta'
  const f = faixas.find((x) => dentroDaFaixa(i, x))
  return f?.label ?? moeda(i.preco)
}
