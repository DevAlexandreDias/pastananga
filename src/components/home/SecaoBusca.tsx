import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { useLocation } from 'react-router-dom'
import { BuscaRapida } from '../search/BuscaRapida'
import { BuscaGuiada } from '../search/BuscaGuiada'

const abas = [
  { id: 'filtros', rotulo: 'Busca por filtros', apoio: 'Para quem já sabe o que procura' },
  { id: 'guiada', rotulo: 'Encontre seu lugar', apoio: 'Cinco perguntas, uma seleção sob medida' },
] as const
type Aba = (typeof abas)[number]['id']

export function SecaoBusca() {
  const { hash } = useLocation()
  const [aba, setAba] = useState<Aba>('filtros')
  const ref = useRef<HTMLElement>(null)
  const botoes = useRef<(HTMLButtonElement | null)[]>([])

  useEffect(() => {
    if (hash === '#encontre') {
      setAba('guiada')
      requestAnimationFrame(() => ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
    }
  }, [hash])

  const teclado = (e: KeyboardEvent, n: number) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    const prox = (n + (e.key === 'ArrowRight' ? 1 : -1) + abas.length) % abas.length
    setAba(abas[prox].id)
    botoes.current[prox]?.focus()
  }

  return (
    <section ref={ref} id="busca" aria-labelledby="busca-titulo" className="relative z-10 sm:px-8">
      <span id="encontre" className="absolute -top-24" aria-hidden="true" />
      <div className="mx-auto max-w-[90rem] border-b border-linha/80 bg-branco px-5 py-10 sm:-mt-16 sm:rounded-[4px] sm:border sm:p-8 sm:shadow-[0_40px_80px_-48px_rgb(17_38_45/0.55)] lg:-mt-24 lg:p-10">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <h2 id="busca-titulo" className="text-[clamp(1.75rem,3.2vw,2.75rem)] text-petroleo">
            Que lugar você procura?
          </h2>
          <div role="tablist" aria-label="Modo de busca" className="grid grid-cols-2 gap-1 rounded-[4px] bg-areia-50 p-1 lg:min-w-[30rem]">
            {abas.map((a, n) => (
              <button
                key={a.id}
                ref={(el) => {
                  botoes.current[n] = el
                }}
                role="tab"
                id={`aba-${a.id}`}
                aria-selected={aba === a.id}
                aria-controls={`painel-${a.id}`}
                tabIndex={aba === a.id ? 0 : -1}
                onClick={() => setAba(a.id)}
                onKeyDown={(e) => teclado(e, n)}
                className={`rounded-[3px] px-3 py-2.5 text-left transition-colors sm:px-4 ${
                  aba === a.id ? 'bg-white text-petroleo shadow-sm' : 'text-grafite-600 hover:text-petroleo'
                }`}
              >
                <span className="block text-[0.9375rem] font-medium">{a.rotulo}</span>
                <span className="hidden text-xs text-grafite-600 sm:block">{a.apoio}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="mt-8 border-t border-linha pt-8">
          <div role="tabpanel" id="painel-filtros" aria-labelledby="aba-filtros" hidden={aba !== 'filtros'}>
            <BuscaRapida />
          </div>
          <div role="tabpanel" id="painel-guiada" aria-labelledby="aba-guiada" hidden={aba !== 'guiada'}>
            {aba === 'guiada' && <BuscaGuiada />}
          </div>
        </div>
      </div>
    </section>
  )
}
