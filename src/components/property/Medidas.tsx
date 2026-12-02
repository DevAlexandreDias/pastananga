import { BedDouble, Bath, Car, Maximize2, Sparkles } from 'lucide-react'
import type { Imovel } from '../../data/types'
import { area as fmtArea } from '../../lib/format'

/** Metragem, quartos, suítes e vagas com ícone e texto (nunca só ícone). */
export function Medidas({ imovel, className = '', completo }: { imovel: Imovel; className?: string; completo?: boolean }) {
  const itens = [
    { icone: Maximize2, valor: fmtArea(imovel.area), rotulo: 'área privativa', mostrar: true },
    { icone: BedDouble, valor: String(imovel.quartos), rotulo: imovel.quartos === 1 ? 'quarto' : 'quartos', mostrar: imovel.quartos > 0 },
    { icone: Sparkles, valor: String(imovel.suites), rotulo: imovel.suites === 1 ? 'suíte' : 'suítes', mostrar: imovel.suites > 0 },
    { icone: Bath, valor: String(imovel.banheiros), rotulo: imovel.banheiros === 1 ? 'banheiro' : 'banheiros', mostrar: !!completo || imovel.quartos === 0 },
    { icone: Car, valor: String(imovel.vagas), rotulo: imovel.vagas === 1 ? 'vaga' : 'vagas', mostrar: imovel.vagas > 0 },
  ].filter((i) => i.mostrar)
  return (
    <ul className={`flex flex-wrap gap-x-4 gap-y-1.5 text-[0.875rem] text-grafite-600 ${className}`}>
      {itens.map(({ icone: I, valor, rotulo }) => (
        <li key={rotulo} className="inline-flex items-center gap-1.5">
          <I className="h-4 w-4 text-champagne-700" strokeWidth={1.5} aria-hidden="true" />
          <span>
            <span className="font-medium text-grafite">{valor}</span> {rotulo === 'área privativa' ? '' : rotulo}
            {rotulo === 'área privativa' && <span className="sr-only">de área privativa</span>}
          </span>
        </li>
      ))}
    </ul>
  )
}
