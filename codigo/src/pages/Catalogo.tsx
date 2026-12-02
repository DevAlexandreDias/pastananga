import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { LayoutGrid, Rows3, SlidersHorizontal, X } from 'lucide-react'
import { imoveis } from '../data/properties'
import type { Imovel } from '../data/types'
import { chipsAtivos, escreverFiltros, filtrar, filtrosVazios, lerFiltros, lerOrdem, ordenar, type Filtros, type Ordem } from '../lib/catalogo'
import { bairroLabel, statusLabel, tipoLabel } from '../lib/labels'
import { area, precoImovel } from '../lib/format'
import { linkWhatsApp, mensagemAtendimento } from '../lib/whatsapp'
import { usePagina } from '../hooks/usePagina'
import { PainelFiltros } from '../components/search/PainelFiltros'
import { CartaoImovel } from '../components/property/Cartao'
import { BotaoComparar, BotaoFavorito } from '../components/property/Acoes'
import { Img } from '../components/ui/Img'
import { Botao, BotaoExterno } from '../components/ui/Botao'
import { Dialogo } from '../components/ui/Dialogo'

/** Simula a latência de uma API para demonstrar os estados de carregamento e erro. */
function useCatalogo() {
  const [estado, setEstado] = useState<'carregando' | 'pronto' | 'erro'>('carregando')
  const [params] = useSearchParams()
  const simularErro = params.get('simularErro') === '1'
  const [tentativa, setTentativa] = useState(0)
  useEffect(() => {
    setEstado('carregando')
    const t = window.setTimeout(() => setEstado(simularErro && tentativa === 0 ? 'erro' : 'pronto'), 280)
    return () => window.clearTimeout(t)
  }, [simularErro, tentativa])
  return { estado, dados: estado === 'pronto' ? imoveis : [], tentarDeNovo: () => setTentativa((n) => n + 1) }
}

function tituloPara(f: Filtros) {
  let t = f.empreendimentos ? 'Empreendimentos' : f.investidor ? 'Imóveis para investir' : f.finalidade === 'aluguel' ? 'Imóveis para alugar' : f.finalidade === 'venda' ? 'Imóveis à venda' : 'Imóveis'
  if (f.bairros.length === 1) t += ` em ${bairroLabel[f.bairros[0]]}`
  return t
}

export default function Catalogo() {
  const [params, setParams] = useSearchParams()
  // estado otimista: a interface responde no mesmo instante, a URL acompanha
  const [otimista, setOtimista] = useState<{ f: Filtros; o: Ordem; v: string } | null>(null)
  useEffect(() => setOtimista(null), [params])
  const filtros = useMemo(() => otimista?.f ?? lerFiltros(params), [params, otimista])
  const ordem = otimista?.o ?? lerOrdem(params.get('ordem'))
  const visao = (otimista?.v ?? params.get('visao')) === 'lista' ? 'lista' : 'grade'
  const { estado, dados, tentarDeNovo } = useCatalogo()
  const [painel, setPainel] = useState(false)

  const resultado = useMemo(() => ordenar(filtrar(dados, filtros), ordem), [dados, filtros, ordem])
  const previa = useMemo(() => filtrar(imoveis, filtros).length, [filtros])
  const chips = chipsAtivos(filtros)
  const titulo = tituloPara(filtros)
  usePagina(titulo, { descricao: `${titulo} em João Pessoa. Catálogo de demonstração da PruMar Negócios Imobiliários.` })

  const aplicar = (f: Filtros, o: Ordem = ordem, v: string = visao) => {
    setOtimista({ f, o, v })
    setParams(escreverFiltros(f, o, v), { replace: true, preventScrollReset: true })
  }

  return (
    <div className="mx-auto max-w-[90rem] px-5 pb-28 pt-28 sm:px-8 lg:pt-32">
      <nav aria-label="Você está em" className="text-sm text-grafite-600">
        <Link to="/" className="inline-block py-1 hover:text-mare">
          Início
        </Link>{' '}
        <span aria-hidden="true">/</span> <span aria-current="page">Imóveis</span>
      </nav>
      <div className="mt-4 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <h1 className="display text-[clamp(2.25rem,5vw,4.25rem)] text-petroleo">{titulo}</h1>
        <p className="text-grafite-600" aria-live="polite" aria-atomic="true">
          {estado === 'carregando' ? 'Carregando imóveis' : `${resultado.length} ${resultado.length === 1 ? 'imóvel encontrado' : 'imóveis encontrados'}`}
        </p>
      </div>
      <p className="mt-4 max-w-3xl rounded-[3px] border-l-2 border-champagne bg-areia-50 px-4 py-3 text-sm text-grafite-600">
        Catálogo de demonstração: imóveis, fotos e valores são ilustrativos e não representam ofertas reais da PruMar. A estrutura está pronta para receber os
        dados do sistema da imobiliária.
      </p>

      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        <aside aria-label="Filtros" className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto pb-6 pr-3">
            <h2 className="sr-only">Filtros</h2>
            <PainelFiltros filtros={filtros} mudar={(f) => aplicar(f)} />
          </div>
        </aside>

        <section aria-label="Resultados" className="min-w-0 lg:col-span-9">
          <div className="flex flex-wrap items-center gap-3 border-b border-linha pb-4">
            <Botao variante="secundario" tamanho="sm" className="lg:hidden" onClick={() => setPainel(true)} aria-haspopup="dialog">
              <SlidersHorizontal className="h-4 w-4" /> Filtros{chips.length ? ` (${chips.length})` : ''}
            </Botao>
            <div className="ml-auto flex items-center gap-3">
              <label htmlFor="ordem" className="sr-only">
                Ordenar por
              </label>
              <select id="ordem" className="campo min-h-10 w-auto py-1.5 text-sm" value={ordem} onChange={(e) => aplicar(filtros, e.target.value as Ordem)}>
                <option value="relevancia">Mais relevantes</option>
                <option value="menor-valor">Menor valor</option>
                <option value="maior-valor">Maior valor</option>
                <option value="maior-area">Maior área</option>
              </select>
              <div role="group" aria-label="Visualização" className="flex rounded-[4px] border border-linha p-0.5">
                {(
                  [
                    ['grade', 'Grade editorial', LayoutGrid],
                    ['lista', 'Lista compacta', Rows3],
                  ] as const
                ).map(([v, rotulo, I]) => (
                  <button
                    key={v}
                    type="button"
                    aria-pressed={visao === v}
                    onClick={() => aplicar(filtros, ordem, v)}
                    className={`inline-flex min-h-9 items-center gap-1.5 rounded-[3px] px-2.5 text-sm ${visao === v ? 'bg-petroleo text-branco' : 'text-grafite-600 hover:text-petroleo'}`}
                  >
                    <I className="h-4 w-4" aria-hidden="true" />
                    <span className="hidden sm:inline">{rotulo}</span>
                    <span className="sr-only sm:hidden">{rotulo}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {chips.length > 0 && (
            <ul className="mt-4 flex flex-wrap items-center gap-2" aria-label="Filtros ativos">
              {chips.map((c) => (
                <li key={c.id}>
                  <button
                    type="button"
                    onClick={() => aplicar(c.remover(filtros))}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-petroleo/25 bg-white pl-3 pr-2 text-sm text-petroleo hover:border-petroleo"
                    aria-label={`Remover filtro ${c.label}`}
                  >
                    {c.label} <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </li>
              ))}
              <li>
                <button type="button" onClick={() => aplicar(filtrosVazios())} className="min-h-9 px-2 text-sm text-mare underline underline-offset-4">
                  Limpar filtros
                </button>
              </li>
            </ul>
          )}

          <div className="mt-8">
            {estado === 'carregando' && <Esqueleto visao={visao} />}
            {estado === 'erro' && (
              <div role="alert" className="rounded-[3px] border border-erro/30 bg-white p-8">
                <h2 className="font-serif text-2xl text-petroleo">Não foi possível carregar os imóveis</h2>
                <p className="mt-2 text-grafite-600">A conexão com o catálogo falhou. Seus filtros foram mantidos.</p>
                <Botao className="mt-5" onClick={tentarDeNovo}>
                  Tentar de novo
                </Botao>
              </div>
            )}
            {estado === 'pronto' && resultado.length === 0 && <Vazio chips={chips} filtros={filtros} aplicar={aplicar} />}
            {estado === 'pronto' && resultado.length > 0 && visao === 'grade' && (
              <ul className="grid gap-x-6 gap-y-14 sm:grid-cols-2 xl:grid-cols-3">
                {resultado.map((i, n) => {
                  const largo = n === 0 && ordem === 'relevancia' && resultado.length >= 4
                  return (
                    <li key={i.codigo} className={largo ? 'sm:col-span-2' : ''}>
                      <CartaoImovel
                        imovel={i}
                        titulo="h2"
                        proporcao={largo ? 'aspect-[4/3] sm:aspect-[16/10]' : 'aspect-[4/5]'}
                        sizes={largo ? '(min-width: 1280px) 50vw, (min-width: 640px) 90vw, 100vw' : '(min-width: 1280px) 25vw, (min-width: 640px) 45vw, 100vw'}
                      />
                    </li>
                  )
                })}
              </ul>
            )}
            {estado === 'pronto' && resultado.length > 0 && visao === 'lista' && <ListaCompacta lista={resultado} />}
          </div>
        </section>
      </div>

      <Dialogo aberto={painel} aoFechar={() => setPainel(false)} rotulo="Filtros" className="h-[100dvh] w-screen">
        <div className="flex h-full flex-col bg-branco">
          <div className="flex items-center justify-between border-b border-linha px-5 py-3">
            <h2 className="font-serif text-2xl text-petroleo">Filtros</h2>
            <button type="button" onClick={() => setPainel(false)} className="inline-flex h-11 items-center gap-2 px-2 text-sm" autoFocus>
              <X className="h-5 w-5" /> Fechar
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-5 py-5">
            <PainelFiltros filtros={filtros} mudar={(f) => aplicar(f)} />
          </div>
          <div className="flex gap-3 border-t border-linha px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            <Botao variante="secundario" onClick={() => aplicar(filtrosVazios())}>
              Limpar
            </Botao>
            <Botao className="flex-1" onClick={() => setPainel(false)}>
              {previa === 0 ? 'Nenhum imóvel' : `Ver ${previa} ${previa === 1 ? 'imóvel' : 'imóveis'}`}
            </Botao>
          </div>
        </div>
      </Dialogo>
    </div>
  )
}

function Vazio({ chips, filtros, aplicar }: { chips: ReturnType<typeof chipsAtivos>; filtros: Filtros; aplicar: (f: Filtros) => void }) {
  return (
    <div className="rounded-[3px] border border-dashed border-linha bg-white/60 px-6 py-14 text-center">
      <h2 className="font-serif text-[1.75rem] text-petroleo">Nenhum imóvel com todos esses filtros</h2>
      <p className="mx-auto mt-2 max-w-md text-grafite-600">Remova um filtro para ampliar a busca, ou peça a um corretor opções que ainda não estão no site.</p>
      {chips.length > 0 && (
        <ul className="mt-6 flex flex-wrap justify-center gap-2">
          {chips.slice(-3).map((c) => (
            <li key={c.id}>
              <button type="button" onClick={() => aplicar(c.remover(filtros))} className="min-h-10 rounded-full border border-petroleo/25 px-4 text-sm text-petroleo hover:border-petroleo">
                Remover {c.label}
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Botao variante="secundario" onClick={() => aplicar(filtrosVazios())}>
          Limpar todos os filtros
        </Botao>
        <BotaoExterno href={linkWhatsApp(mensagemAtendimento('Não encontrei no site o imóvel que procuro.'))}>Falar com um corretor</BotaoExterno>
      </div>
    </div>
  )
}

function Esqueleto({ visao }: { visao: string }) {
  return (
    <div aria-hidden="true" className={visao === 'lista' ? 'space-y-3' : 'grid gap-6 sm:grid-cols-2 xl:grid-cols-3'}>
      {Array.from({ length: visao === 'lista' ? 6 : 6 }).map((_, n) =>
        visao === 'lista' ? (
          <div key={n} className="h-20 animate-pulse rounded-[3px] bg-areia" />
        ) : (
          <div key={n}>
            <div className="aspect-[4/5] animate-pulse rounded-[2px] bg-areia" />
            <div className="mt-4 h-4 w-1/3 animate-pulse rounded bg-areia" />
            <div className="mt-3 h-6 w-2/3 animate-pulse rounded bg-areia" />
          </div>
        ),
      )}
    </div>
  )
}

function ListaCompacta({ lista }: { lista: Imovel[] }) {
  return (
    <>
      <div className="hidden relative overflow-x-auto md:block">
        <table className="w-full border-collapse text-left text-sm">
          <caption className="sr-only">Imóveis em lista compacta para comparação</caption>
          <thead className="border-b border-petroleo/20 text-grafite-600">
            <tr>
              <th scope="col" className="py-3 pr-4 font-medium">Imóvel</th>
              <th scope="col" className="px-3 py-3 font-medium">Bairro</th>
              <th scope="col" className="px-3 py-3 text-right font-medium">Área</th>
              <th scope="col" className="px-3 py-3 text-right font-medium">Quartos</th>
              <th scope="col" className="px-3 py-3 text-right font-medium">Suítes</th>
              <th scope="col" className="px-3 py-3 text-right font-medium">Vagas</th>
              <th scope="col" className="px-3 py-3 text-right font-medium">Valor</th>
              <th scope="col" className="px-3 py-3 font-medium">Status</th>
              <th scope="col" className="py-3 pl-3 font-medium"><span className="sr-only">Ações</span></th>
            </tr>
          </thead>
          <tbody>
            {lista.map((i) => (
              <tr key={i.codigo} className="border-b border-linha align-middle hover:bg-areia-50">
                <th scope="row" className="py-3 pr-4 font-normal">
                  <div className="flex items-center gap-3">
                    <Img foto={i.fotos[0]} decorativa sizes="64px" larguraMax={480} className="h-12 w-16 shrink-0 rounded-[2px]" />
                    <div>
                      <Link to={`/imovel/${i.codigo}`} className="inline-block py-0.5 font-serif text-lg leading-tight text-petroleo hover:text-mare">
                        {i.nome}
                      </Link>
                      <p className="text-xs text-grafite-600">
                        {i.codigo}, {tipoLabel[i.tipo].toLowerCase()}
                      </p>
                    </div>
                  </div>
                </th>
                <td className="whitespace-nowrap px-3 py-3">{bairroLabel[i.bairro]}</td>
                <td className="whitespace-nowrap px-3 py-3 text-right tabular-nums">{area(i.area)}</td>
                <td className="px-3 py-3 text-right tabular-nums">{i.quartos || '–'}</td>
                <td className="px-3 py-3 text-right tabular-nums">{i.suites || '–'}</td>
                <td className="px-3 py-3 text-right tabular-nums">{i.vagas}</td>
                <td className="whitespace-nowrap px-3 py-3 text-right tabular-nums">{precoImovel(i)}</td>
                <td className="px-3 py-3 text-grafite-600">{statusLabel[i.status]}</td>
                <td className="py-3 pl-3">
                  <div className="flex items-center justify-end gap-1">
                    <BotaoComparar codigo={i.codigo} nome={i.nome} compacto />
                    <BotaoFavorito codigo={i.codigo} nome={i.nome} claro={false} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="space-y-3 md:hidden">
        {lista.map((i) => (
          <li key={i.codigo} className="relative grid grid-cols-[5.5rem_1fr] gap-3 rounded-[3px] border border-linha bg-white p-3">
            <Img foto={i.fotos[0]} decorativa sizes="88px" larguraMax={480} className="aspect-square w-full rounded-[2px]" />
            <div className="min-w-0">
              <Link to={`/imovel/${i.codigo}`} className="block py-0.5 font-serif text-lg leading-tight text-petroleo">
                {i.nome}
              </Link>
              <p className="text-xs text-grafite-600">
                {bairroLabel[i.bairro]}, {i.codigo}
              </p>
              <p className="mt-1 text-sm">
                {area(i.area)}
                {i.quartos ? `, ${i.quartos} qts` : ''}, {i.vagas} {i.vagas === 1 ? 'vaga' : 'vagas'}
              </p>
              <div className="mt-1 flex items-center justify-between gap-2">
                <p className="text-sm font-medium">{precoImovel(i)}</p>
                <div className="flex">
                  <BotaoComparar codigo={i.codigo} nome={i.nome} compacto />
                  <BotaoFavorito codigo={i.codigo} nome={i.nome} claro={false} />
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}
