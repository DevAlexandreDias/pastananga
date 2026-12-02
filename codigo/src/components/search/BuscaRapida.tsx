import { useId, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronDown } from 'lucide-react'
import { imoveis } from '../../data/properties'
import type { BairroSlug, Finalidade, TipoImovel } from '../../data/types'
import { escreverFiltros, faixas, filtrar, filtrosVazios, type Filtros } from '../../lib/catalogo'
import { bairroLabel, tipoLabel } from '../../lib/labels'
import { Botao } from '../ui/Botao'

/** Busca tradicional resumida da home: mostra a contagem ao vivo e leva ao catálogo filtrado. */
export function BuscaRapida() {
  const id = useId()
  const navegar = useNavigate()
  const [f, setF] = useState<Filtros>({ ...filtrosVazios(), finalidade: 'venda' })
  const [mais, setMais] = useState(false)
  const total = useMemo(() => filtrar(imoveis, f).length, [f])
  const set = (p: Partial<Filtros>) => setF((x) => ({ ...x, ...p }))

  const enviar = (e: FormEvent) => {
    e.preventDefault()
    navegar(`/imoveis?${escreverFiltros(f).toString()}`)
  }

  return (
    <form onSubmit={enviar} aria-describedby={`${id}-total`}>
      <fieldset>
        <legend className="sr-only">Finalidade</legend>
        <div className="inline-flex rounded-full border border-linha bg-areia-50 p-1">
          {(['venda', 'aluguel'] as Finalidade[]).map((v) => (
            <label key={v} className="relative cursor-pointer">
              <input
                type="radio"
                name={`${id}-fin`}
                value={v}
                checked={f.finalidade === v}
                onChange={() => set({ finalidade: v, faixa: undefined })}
                className="peer sr-only"
              />
              <span className="block rounded-full px-5 py-2 text-[0.9375rem] text-grafite-600 transition-colors peer-checked:bg-petroleo peer-checked:text-branco peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-mare">
                {v === 'venda' ? 'Comprar' : 'Alugar'}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-[1.1fr_1fr_1.2fr_0.8fr_auto] lg:items-end">
        <Campo rotulo="Bairro" id={`${id}-bairro`}>
          <select
            id={`${id}-bairro`}
            className="campo"
            value={f.bairros[0] ?? ''}
            onChange={(e) => set({ bairros: e.target.value ? [e.target.value as BairroSlug] : [] })}
          >
            <option value="">Todos os bairros</option>
            {Object.entries(bairroLabel).map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </Campo>
        <Campo rotulo="Tipo de imóvel" id={`${id}-tipo`}>
          <select
            id={`${id}-tipo`}
            className="campo"
            value={f.tipos[0] ?? ''}
            onChange={(e) => set({ tipos: e.target.value ? [e.target.value as TipoImovel] : [] })}
          >
            <option value="">Todos os tipos</option>
            {Object.entries(tipoLabel).map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </Campo>
        <Campo rotulo="Faixa de valor" id={`${id}-faixa`}>
          <select id={`${id}-faixa`} className="campo" value={f.faixa ?? ''} onChange={(e) => set({ faixa: e.target.value || undefined })}>
            <option value="">Qualquer valor</option>
            {faixas
              .filter((x) => x.finalidade === f.finalidade)
              .map((x) => (
                <option key={x.id} value={x.id}>
                  {x.label}
                </option>
              ))}
          </select>
        </Campo>
        <Campo rotulo="Quartos" id={`${id}-q`}>
          <select id={`${id}-q`} className="campo" value={f.quartos ?? ''} onChange={(e) => set({ quartos: e.target.value ? Number(e.target.value) : undefined })}>
            <option value="">Qualquer</option>
            {[1, 2, 3, 4].map((n) => (
              <option key={n} value={n}>
                {n}+ {n === 1 ? 'quarto' : 'quartos'}
              </option>
            ))}
          </select>
        </Campo>
        <Botao type="submit" tamanho="md" className="h-12 sm:col-span-2 lg:col-span-1" disabled={total === 0}>
          {total === 0 ? 'Nenhum imóvel' : `Ver ${total} ${total === 1 ? 'imóvel' : 'imóveis'}`}
        </Botao>
      </div>

      <button
        type="button"
        onClick={() => setMais((v) => !v)}
        aria-expanded={mais}
        aria-controls={`${id}-mais`}
        className="mt-4 inline-flex min-h-11 items-center gap-1.5 text-sm text-mare"
      >
        Área e código de referência
        <ChevronDown className={`h-4 w-4 transition-transform ${mais ? 'rotate-180' : ''}`} />
      </button>
      <div id={`${id}-mais`} hidden={!mais} className="mt-2 grid gap-4 sm:grid-cols-3 lg:max-w-3xl">
        <Campo rotulo="Área mínima (m²)" id={`${id}-amin`}>
          <input
            id={`${id}-amin`}
            className="campo"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={4}
            value={f.areaMin ?? ''}
            onChange={(e) => set({ areaMin: Number(e.target.value.replace(/\D/g, '')) || undefined })}
          />
        </Campo>
        <Campo rotulo="Área máxima (m²)" id={`${id}-amax`}>
          <input
            id={`${id}-amax`}
            className="campo"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={4}
            value={f.areaMax ?? ''}
            onChange={(e) => set({ areaMax: Number(e.target.value.replace(/\D/g, '')) || undefined })}
          />
        </Campo>
        <Campo rotulo="Código de referência" id={`${id}-cod`}>
          <input
            id={`${id}-cod`}
            className="campo uppercase placeholder:normal-case"
            placeholder="Ex.: PM-1042"
            maxLength={10}
            value={f.codigo ?? ''}
            onChange={(e) => set({ codigo: e.target.value.replace(/[^a-zA-Z0-9-]/g, '') || undefined })}
          />
        </Campo>
      </div>
      <p id={`${id}-total`} className="sr-only" aria-live="polite">
        {total} imóveis encontrados com estes filtros
      </p>
    </form>
  )
}

export function Campo({ rotulo, id, children, dica }: { rotulo: string; id: string; children: ReactNode; dica?: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-grafite">
        {rotulo}
      </label>
      {children}
      {dica && <p className="text-xs text-grafite-600">{dica}</p>}
    </div>
  )
}
