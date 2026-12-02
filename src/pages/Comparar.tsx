import { Link } from 'react-router-dom'
import { Check, Minus, X } from 'lucide-react'
import { useApp } from '../store/AppStore'
import { imovelPorCodigo } from '../data/properties'
import type { Caracteristica, Imovel } from '../data/types'
import { usePagina } from '../hooks/usePagina'
import { bairroLabel, caracteristicaLabel, statusLabel, tipoLabel } from '../lib/labels'
import { area, moeda, precoImovel } from '../lib/format'
import { Img } from '../components/ui/Img'
import { BotaoLink } from '../components/ui/Botao'

const linhas: [string, (i: Imovel) => string][] = [
  ['Bairro', (i) => bairroLabel[i.bairro]],
  ['Tipo', (i) => tipoLabel[i.tipo]],
  ['Valor', (i) => precoImovel(i)],
  ['Valor por m²', (i) => (i.preco && i.finalidade === 'venda' ? moeda(Math.round(i.preco / i.area)) : 'Não se aplica')],
  ['Área privativa', (i) => area(i.area)],
  ['Quartos', (i) => String(i.quartos)],
  ['Suítes', (i) => String(i.suites)],
  ['Banheiros', (i) => String(i.banheiros)],
  ['Vagas', (i) => String(i.vagas)],
  ['Condomínio', (i) => (i.condominio ? `${moeda(i.condominio)}/mês` : 'A confirmar')],
  ['IPTU', (i) => (i.iptu ? `${moeda(i.iptu)}/ano` : 'A confirmar')],
  ['Situação', (i) => statusLabel[i.status]],
]

export default function Comparar() {
  usePagina('Comparar imóveis')
  const { comparar, alternarComparar } = useApp()
  const lista = comparar.map(imovelPorCodigo).filter((x) => x != null)
  const caracs = (Object.keys(caracteristicaLabel) as Caracteristica[]).filter((c) => lista.some((i) => i.caracteristicas.includes(c)))

  return (
    <div className="mx-auto max-w-[90rem] px-5 pb-28 pt-28 sm:px-8 lg:pt-36">
      <h1 className="display text-[clamp(2.25rem,5vw,4.25rem)] text-petroleo">Comparar imóveis</h1>
      <p className="mt-3 text-grafite-600">Até três imóveis lado a lado. Valores ilustrativos.</p>
      {lista.length === 0 ? (
        <div className="mt-12 rounded-[3px] border border-dashed border-linha px-6 py-16 text-center">
          <h2 className="font-serif text-2xl text-petroleo">Nenhum imóvel selecionado</h2>
          <p className="mx-auto mt-2 max-w-md text-grafite-600">No catálogo, marque “Comparar” em até três imóveis.</p>
          <BotaoLink to="/imoveis" className="mt-6">
            Escolher imóveis
          </BotaoLink>
        </div>
      ) : (
        <div className="mt-10 relative overflow-x-auto rounded-[3px] border border-linha bg-white">
          <table className="w-full min-w-[40rem] border-collapse text-left text-[0.9375rem]">
            <caption className="sr-only">Comparação de {lista.length} imóveis</caption>
            <thead>
              <tr>
                <td className="sticky left-0 z-10 w-40 bg-white p-4" />
                {lista.map((i) => (
                  <th key={i.codigo} scope="col" className="min-w-[14rem] p-4 align-top font-normal">
                    <Img foto={i.fotos[0]} decorativa sizes="280px" larguraMax={768} className="aspect-[4/3] w-full rounded-[2px]" />
                    <Link to={`/imovel/${i.codigo}`} className="mt-3 block font-serif text-xl leading-tight text-petroleo hover:text-mare">
                      {i.nome}
                    </Link>
                    <p className="text-xs text-grafite-600">{i.codigo}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <BotaoLink to={`/imovel/${i.codigo}?agendar=1`} tamanho="sm">
                        Agendar visita
                      </BotaoLink>
                      <button type="button" onClick={() => alternarComparar(i.codigo)} className="inline-flex min-h-10 items-center gap-1 px-2 text-sm text-grafite-600 hover:text-erro">
                        <X className="h-4 w-4" /> Remover
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {linhas.map(([rotulo, fn]) => (
                <tr key={rotulo} className="border-t border-linha">
                  <th scope="row" className="sticky left-0 z-10 bg-white p-4 text-sm font-medium text-grafite-600">
                    {rotulo}
                  </th>
                  {lista.map((i) => (
                    <td key={i.codigo} className="p-4 tabular-nums">
                      {fn(i)}
                    </td>
                  ))}
                </tr>
              ))}
              {caracs.map((c) => (
                <tr key={c} className="border-t border-linha">
                  <th scope="row" className="sticky left-0 z-10 bg-white p-4 text-sm font-medium text-grafite-600">
                    {caracteristicaLabel[c]}
                  </th>
                  {lista.map((i) => (
                    <td key={i.codigo} className="p-4">
                      {i.caracteristicas.includes(c) ? (
                        <span className="inline-flex items-center gap-1.5 text-sucesso">
                          <Check className="h-4 w-4" /> Sim
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-grafite-600">
                          <Minus className="h-4 w-4" /> Não
                        </span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {lista.length > 0 && lista.length < 3 && (
        <p className="mt-6 text-sm text-grafite-600">
          Você pode incluir mais {3 - lista.length}.{' '}
          <Link to="/imoveis" className="text-mare underline underline-offset-4">
            Voltar ao catálogo
          </Link>
        </p>
      )}
    </div>
  )
}
