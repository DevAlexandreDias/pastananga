import { Link } from 'react-router-dom'
import type { ComponentProps, ReactNode } from 'react'

type Variante = 'primario' | 'secundario' | 'claro' | 'contorno-claro' | 'texto'
type Tamanho = 'md' | 'lg' | 'sm'

const base =
  'inline-flex items-center justify-center gap-2 rounded-[3px] font-medium transition-[background-color,color,border-color,transform] duration-200 ease-[var(--ease-arq)] active:translate-y-px disabled:pointer-events-none disabled:opacity-50 select-none'
const variantes: Record<Variante, string> = {
  primario: 'bg-mare text-branco hover:bg-mare-700',
  secundario: 'border border-petroleo/30 text-petroleo hover:border-petroleo hover:bg-petroleo hover:text-branco',
  claro: 'bg-branco text-petroleo hover:bg-areia',
  'contorno-claro': 'border border-branco/50 text-branco hover:bg-branco hover:text-petroleo on-dark',
  texto: 'text-mare underline decoration-1 underline-offset-4 hover:decoration-2 px-0!',
}
const tamanhos: Record<Tamanho, string> = {
  sm: 'min-h-10 px-4 text-sm',
  md: 'min-h-12 px-5 text-[0.9375rem]',
  lg: 'min-h-14 px-7 text-base',
}

interface Comum {
  variante?: Variante
  tamanho?: Tamanho
  className?: string
  children: ReactNode
}

export const classesBotao = (v: Variante = 'primario', t: Tamanho = 'md', extra = '') =>
  `${base} ${variantes[v]} ${tamanhos[t]} ${extra}`

export function Botao({ variante, tamanho, className, children, ...p }: Comum & ComponentProps<'button'>) {
  return (
    <button type="button" className={classesBotao(variante, tamanho, className)} {...p}>
      {children}
    </button>
  )
}

export function BotaoLink({ variante, tamanho, className, children, ...p }: Comum & ComponentProps<typeof Link>) {
  return (
    <Link className={classesBotao(variante, tamanho, className)} {...p}>
      {children}
    </Link>
  )
}

export function BotaoExterno({ variante, tamanho, className, children, ...p }: Comum & ComponentProps<'a'>) {
  return (
    <a target="_blank" rel="noopener noreferrer" className={classesBotao(variante, tamanho, className)} {...p}>
      {children}
    </a>
  )
}
