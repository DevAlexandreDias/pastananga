import { useEffect, useId, useState, type ReactNode } from 'react'
import type { BairroSlug, Caracteristica, Finalidade, TipoImovel } from '../../data/types'
import { faixas, type Filtros } from '../../lib/catalogo'
import { bairroLabel, caracteristicaLabel, tipoLabel } from '../../lib/labels'

interface Props {
  filtros: Filtros
  mudar: (f: Filtros) => void
}

function Grupo({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <fieldset className="border-t border-linha py-5 first:border-t-0 first:pt-0">
      <legend className="float-left mb-3 w-full text-sm font-medium text-grafite">{titulo}</legend>
      <div className="clear-both">{children}</div>
    </fieldset>
  )
}

function Marcador({ marcado, onChange, children, tipo = 'checkbox', nome }: { marcado: boolean; onChange: () => void; children: ReactNode; tipo?: 'checkbox' | 'radio'; nome?: string }) {
  return (
    <label className="flex min-h-10 cursor-pointer items-center gap-3 text-[0.9375rem] text-grafite hover:text-petroleo">
      <input type={tipo} name={nome} checked={marcado} onChange={onChange} className="h-[1.125rem] w-[1.125rem] shrink-0 accent-[var(--color-mare)]" />
      {children}
    </label>
  )
}

/** Campo numérico que só confirma o valor após uma pausa na digitação. */
function CampoNumero({ id, rotulo, valor, aoConfirmar }: { id: string; rotulo: string; valor?: number; aoConfirmar: (v?: number) => void }) {
  const [txt, setTxt] = useState(valor ? String(valor) : '')
  useEffect(() => setTxt(valor ? String(valor) : ''), [valor])
  useEffect(() => {
    const t = window.setTimeout(() => {
      const n = Number(txt) || undefined
      if (n !== valor) aoConfirmar(n)
    }, 450)
    return () => window.clearTimeout(t)
  }, [txt]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div>
      <label htmlFor={id} className="text-xs text-grafite-600">
        {rotulo}
      </label>
      <input
        id={id}
        inputMode="numeric"
        pattern="[0-9]*"
        maxLength={4}
        className="campo mt-1"
        value={txt}
        onChange={(e) => setTxt(e.target.value.replace(/\D/g, ''))}
      />
    </div>
  )
}

export function PainelFiltros({ filtros: f, mudar }: Props) {
  const id = useId()
  const set = (p: Partial<Filtros>) => mudar({ ...f, ...p })
  const alternar = <T,>(lista: T[], v: T) => (lista.includes(v) ? lista.filter((x) => x !== v) : [...lista, v])
  const faixasVisiveis = f.finalidade ? faixas.filter((x) => x.finalidade === f.finalidade) : faixas

  return (
    <div>
      <Grupo titulo="Finalidade">
        <div className="grid grid-cols-3 gap-1 rounded-[4px] bg-areia-50 p-1">
          {([undefined, 'venda', 'aluguel'] as (Finalidade | undefined)[]).map((v) => (
            <label key={v ?? 'todos'} className="relative">
              <input
                type="radio"
                name={`${id}-fin`}
                className="peer sr-only"
                checked={f.finalidade === v}
                onChange={() => set({ finalidade: v, faixa: undefined })}
              />
              <span className="block cursor-pointer rounded-[3px] py-2 text-center text-sm text-grafite-600 peer-checked:bg-white peer-checked:text-petroleo peer-checked:shadow-sm peer-focus-visible:outline-2 peer-focus-visible:outline-mare">
                {v === 'venda' ? 'Comprar' : v === 'aluguel' ? 'Alugar' : 'Todos'}
              </span>
            </label>
          ))}
        </div>
      </Grupo>

      <Grupo titulo="Bairro">
        {(Object.keys(bairroLabel) as BairroSlug[]).map((b) => (
          <Marcador key={b} marcado={f.bairros.includes(b)} onChange={() => set({ bairros: alternar(f.bairros, b) })}>
            {bairroLabel[b]}
          </Marcador>
        ))}
      </Grupo>

      <Grupo titulo="Tipo de imóvel">
        {(Object.keys(tipoLabel) as TipoImovel[]).map((t) => (
          <Marcador key={t} marcado={f.tipos.includes(t)} onChange={() => set({ tipos: alternar(f.tipos, t) })}>
            {tipoLabel[t]}
          </Marcador>
        ))}
      </Grupo>

      <Grupo titulo="Faixa de valor">
        <Marcador tipo="radio" nome={`${id}-faixa`} marcado={!f.faixa} onChange={() => set({ faixa: undefined })}>
          Qualquer valor
        </Marcador>
        {faixasVisiveis.map((x) => (
          <Marcador key={x.id} tipo="radio" nome={`${id}-faixa`} marcado={f.faixa === x.id} onChange={() => set({ faixa: x.id, finalidade: x.finalidade })}>
            {x.label}
          </Marcador>
        ))}
      </Grupo>

      <Grupo titulo="Quartos">
        <div className="flex flex-wrap gap-2">
          {[undefined, 1, 2, 3, 4].map((n) => (
            <button
              key={n ?? 0}
              type="button"
              aria-pressed={f.quartos === n}
              onClick={() => set({ quartos: n })}
              className={`min-h-10 min-w-12 rounded-full border px-3 text-sm transition-colors ${
                f.quartos === n ? 'border-petroleo bg-petroleo text-branco' : 'border-linha hover:border-petroleo/60'
              }`}
            >
              {n ? `${n}+` : 'Qualquer'}
            </button>
          ))}
        </div>
      </Grupo>

      <Grupo titulo="Área privativa (m²)">
        <div className="grid grid-cols-2 gap-3">
          <CampoNumero id={`${id}-amin`} rotulo="Mínima" valor={f.areaMin} aoConfirmar={(v) => set({ areaMin: v })} />
          <CampoNumero id={`${id}-amax`} rotulo="Máxima" valor={f.areaMax} aoConfirmar={(v) => set({ areaMax: v })} />
        </div>
      </Grupo>

      <Grupo titulo="Características">
        {(Object.keys(caracteristicaLabel) as Caracteristica[]).map((c) => (
          <Marcador key={c} marcado={f.caracteristicas.includes(c)} onChange={() => set({ caracteristicas: alternar(f.caracteristicas, c) })}>
            {caracteristicaLabel[c]}
          </Marcador>
        ))}
      </Grupo>

      <Grupo titulo="Perfil">
        <Marcador marcado={!!f.empreendimentos} onChange={() => set({ empreendimentos: !f.empreendimentos || undefined })}>
          Somente empreendimentos
        </Marcador>
        <Marcador marcado={!!f.investidor} onChange={() => set({ investidor: !f.investidor || undefined })}>
          Indicados para investidores
        </Marcador>
      </Grupo>

      <Grupo titulo="Código de referência">
        <label htmlFor={`${id}-cod`} className="sr-only">
          Código de referência
        </label>
        <input
          id={`${id}-cod`}
          className="campo uppercase placeholder:normal-case"
          placeholder="Ex.: PM-1042"
          maxLength={10}
          value={f.codigo ?? ''}
          onChange={(e) => set({ codigo: e.target.value.replace(/[^a-zA-Z0-9-]/g, '') || undefined })}
        />
      </Grupo>
    </div>
  )
}
