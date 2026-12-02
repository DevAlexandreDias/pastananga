import type { Imovel } from '../data/types'

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })
const num = new Intl.NumberFormat('pt-BR')
const dataLonga = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' })
const dataCurta = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' })

export const moeda = (v: number) => brl.format(v)
export const numero = (v: number) => num.format(v)
export const area = (v: number) => `${num.format(v)} m²`

/** Converte 'AAAA-MM-DD' em Date local (sem deslocamento de fuso). */
export const dataLocal = (iso: string) => {
  const [a, m, d] = iso.split('-').map(Number)
  return new Date(a, (m ?? 1) - 1, d ?? 1)
}
export const dataPorExtenso = (iso: string) => dataLonga.format(dataLocal(iso))
export const dataNumerica = (iso: string) => dataCurta.format(dataLocal(iso.slice(0, 10)))
export const isoHoje = (offsetDias = 0) => {
  const d = new Date()
  d.setDate(d.getDate() + offsetDias)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

export function precoImovel(i: Pick<Imovel, 'preco' | 'finalidade' | 'precoAPartirDe'>) {
  if (i.preco == null) return 'Valor sob consulta'
  const base = moeda(i.preco)
  if (i.finalidade === 'aluguel') return `${base}/mês`
  return i.precoAPartirDe ? `A partir de ${base}` : base
}

export const plural = (n: number, um: string, varios: string) => `${num.format(n)} ${n === 1 ? um : varios}`

/** Remove acentos e caixa para buscas ("acai" encontra "açaí"). */
export const normalizar = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()

/** (83) 99999-9999 a partir de qualquer entrada */
export function mascaraTelefone(v: string) {
  const d = v.replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, '').slice(0, 11)
  if (d.length <= 2) return d.length ? `(${d}` : ''
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`
}
