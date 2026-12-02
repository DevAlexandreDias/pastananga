import { isoHoje } from './format'

export type Erros<T extends string> = Partial<Record<T, string>>

export function validarNome(v: string) {
  const n = v.trim()
  if (!n) return 'Informe seu nome para o corretor saber com quem falar.'
  if (n.length < 3) return 'Nome muito curto: use pelo menos 3 letras.'
  if (n.length > 80) return 'Use no máximo 80 caracteres.'
  if (!/^[\p{L}\s'.-]+$/u.test(n)) return 'Use apenas letras, espaços, apóstrofo ou hífen.'
  return undefined
}

/** Celular ou fixo brasileiro com DDD (10 ou 11 dígitos). */
export function validarWhatsApp(v: string) {
  const d = v.replace(/\D/g, '')
  if (!d) return 'Informe um WhatsApp com DDD, por exemplo (83) 99999-9999.'
  if (d.length < 10 || d.length > 11) return 'Confira o número: são 10 ou 11 dígitos com o DDD.'
  const ddd = Number(d.slice(0, 2))
  if (ddd < 11 || ddd > 99 || d[0] === '0' || d[1] === '0') return 'DDD inválido: confira os dois primeiros dígitos.'
  if (d.length === 11 && d[2] !== '9') return 'Celulares com 11 dígitos começam com 9 depois do DDD.'
  return undefined
}

export function validarEmail(v: string) {
  const e = v.trim()
  if (!e) return undefined // opcional
  if (e.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)) return 'E-mail inválido: confira o formato nome@dominio.com.'
  return undefined
}

export const DIAS_MIN = 1
export const DIAS_MAX = 60

export function validarData(v: string) {
  if (!v) return 'Escolha o dia de sua preferência.'
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return 'Data inválida.'
  if (v < isoHoje(DIAS_MIN)) return 'Escolha uma data a partir de amanhã.'
  if (v > isoHoje(DIAS_MAX)) return `Escolha uma data nos próximos ${DIAS_MAX} dias.`
  return undefined
}

export function validarObservacoes(v: string) {
  return v.length > 500 ? 'Use no máximo 500 caracteres.' : undefined
}
