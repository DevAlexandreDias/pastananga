import { Heart, Check, Plus } from 'lucide-react'
import { useApp } from '../../store/AppStore'

export function BotaoFavorito({ codigo, nome, className = '', claro = true }: { codigo: string; nome: string; className?: string; claro?: boolean }) {
  const { favoritos, alternarFavorito } = useApp()
  const salvo = favoritos.includes(codigo)
  return (
    <button
      type="button"
      onClick={() => alternarFavorito(codigo)}
      aria-pressed={salvo}
      aria-label={salvo ? `Remover ${nome} dos favoritos` : `Salvar ${nome} nos favoritos`}
      className={`relative z-10 grid h-11 w-11 place-items-center rounded-full transition-[background-color,transform] duration-200 active:scale-90 ${
        claro ? 'bg-branco/92 text-petroleo shadow-sm backdrop-blur hover:bg-branco' : 'border border-linha text-petroleo hover:bg-areia'
      } ${className}`}
    >
      <Heart className={`h-[1.15rem] w-[1.15rem] transition-colors ${salvo ? 'fill-erro text-erro' : ''}`} strokeWidth={1.7} />
    </button>
  )
}

export function BotaoComparar({ codigo, nome, compacto }: { codigo: string; nome: string; compacto?: boolean }) {
  const { comparar, alternarComparar } = useApp()
  const sel = comparar.includes(codigo)
  return (
    <button
      type="button"
      onClick={() => alternarComparar(codigo)}
      aria-pressed={sel}
      aria-label={compacto ? `${sel ? 'Remover' : 'Adicionar'} ${nome} ${sel ? 'da' : 'à'} comparação` : undefined}
      className={`relative z-10 inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm transition-colors ${
        sel ? 'bg-petroleo text-branco' : 'text-grafite-600 hover:bg-areia hover:text-petroleo'
      }`}
    >
      <span className={`grid h-4 w-4 place-items-center rounded-[3px] border ${sel ? 'border-branco bg-branco text-petroleo' : 'border-current'}`}>
        {sel ? <Check className="h-3 w-3" strokeWidth={2.5} /> : <Plus className="h-3 w-3" strokeWidth={2} />}
      </span>
      {!compacto && 'Comparar'}
    </button>
  )
}
