import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion'
import { Check, Globe, LayoutDashboard, MousePointerClick, UserRound, Inbox } from 'lucide-react'
import { imovelPorCodigo } from '../../data/properties'
import type { Lead, Turno } from '../../data/types'
import { useApp } from '../../store/AppStore'
import { faixas } from '../../lib/catalogo'
import { bairroLabel, etapaLabel, statusVisita, statusVisitaLabel, turnoLabel } from '../../lib/labels'
import { dataNumerica, isoHoje, precoImovel } from '../../lib/format'
import { Img } from '../ui/Img'
import { Botao } from '../ui/Botao'

const passos = [
  'Um visitante acessa o site',
  'Seleciona um imóvel',
  'Informa sua faixa de investimento',
  'Solicita visita para um turno',
  'O pedido aparece no painel',
  'O corretor acompanha e atualiza',
]
const nos = [
  { rotulo: 'Visitante', icone: UserRound },
  { rotulo: 'Site PruMar', icone: Globe },
  { rotulo: 'Solicitação', icone: Inbox },
  { rotulo: 'Painel', icone: LayoutDashboard },
  { rotulo: 'Corretor', icone: MousePointerClick },
]
// em qual nó o "pacote de dados" está em cada passo
const noDoPasso = [0, 1, 1, 2, 3, 4]
const opcoesImovel = ['PM-1042', 'PM-1078', 'PM-1094']

/** Jornada interativa: o avaliador percorre o fluxo e os dados circulam entre os componentes. */
export function Jornada() {
  const { criarSolicitacao, moverEtapa, leads } = useApp()
  const [passo, setPasso] = useState(0)
  const [codigo, setCodigo] = useState<string | null>(null)
  const [faixa, setFaixa] = useState<string | null>(null)
  const [dia, setDia] = useState(isoHoje(2))
  const [turno, setTurno] = useState<Turno>('manha')
  const [leadId, setLeadId] = useState<string | null>(null)
  const imovel = codigo ? imovelPorCodigo(codigo) : undefined
  const lead = leads.find((l) => l.id === leadId) ?? null

  const pode = [true, !!codigo, !!faixa, !!leadId, true, true][passo]
  const solicitar = () => {
    if (!imovel || !faixa) return
    const l = criarSolicitacao({
      nome: 'Visitante da demonstração',
      whatsapp: '(83) 90000-0000',
      imovelCodigo: imovel.codigo,
      faixaInvestimento: faixa,
      dataPreferida: dia,
      turno,
      modalidade: 'presencial',
      origem: 'demonstracao',
    })
    setLeadId(l.id)
    setPasso(4)
  }

  const dados = useMemo(
    () =>
      [
        ['Imóvel', imovel ? `${imovel.nome}` : null],
        ['Código', imovel?.codigo ?? null],
        ['Bairro', imovel ? bairroLabel[imovel.bairro] : null],
        ['Valor anunciado', imovel ? precoImovel(imovel) : null],
        ['Faixa do visitante', faixa],
        ['Dia e turno', passo >= 3 ? `${dataNumerica(dia)}, ${turnoLabel[turno].toLowerCase()}` : null],
        ['Etapa', lead ? etapaLabel[lead.etapa] : null],
        ['Situação da visita', lead ? statusVisitaLabel[statusVisita(lead.etapa)] : null],
      ] as [string, string | null][],
    [imovel, faixa, passo, dia, turno, lead],
  )

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <ol className="space-y-1 lg:col-span-4" aria-label="Etapas da jornada">
        {passos.map((p, n) => (
          <li key={p}>
            <button
              type="button"
              onClick={() => n <= passo && setPasso(n)}
              disabled={n > passo}
              aria-current={n === passo ? 'step' : undefined}
              className={`flex w-full items-center gap-3 rounded-[3px] px-3 py-3 text-left transition-colors ${
                n === passo ? 'bg-branco/10 text-branco' : n < passo ? 'text-branco/80 hover:bg-branco/5' : 'text-branco/40'
              }`}
            >
              <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border text-xs tabular-nums ${n < passo ? 'border-champagne bg-champagne text-petroleo-900' : n === passo ? 'border-branco' : 'border-branco/30'}`}>
                {n < passo ? <Check className="h-3.5 w-3.5" /> : n + 1}
              </span>
              {p}
            </button>
          </li>
        ))}
      </ol>

      <div className="lg:col-span-8">
        <Fluxo ativo={noDoPasso[passo]} />
        <div className="mt-6 grid gap-6 md:grid-cols-[1fr_16rem] md:items-start">
          <div className="min-h-[19rem] rounded-[4px] bg-branco p-5 text-grafite sm:p-6" aria-live="polite">
            <AnimatePresence mode="wait">
              <motion.div key={passo} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>
                <p className="text-xs text-grafite-600">Passo {passo + 1} de 6</p>
                <h3 className="mt-1 font-serif text-2xl text-petroleo">{passos[passo]}</h3>
                {passo === 0 && (
                  <div className="mt-4">
                    <p className="text-grafite-600">A pessoa chega pelo Google, Instagram ou indicação, e encontra a home com busca por filtros e a busca guiada.</p>
                    <Botao className="mt-5" onClick={() => setPasso(1)}>
                      Começar a jornada
                    </Botao>
                  </div>
                )}
                {passo === 1 && (
                  <ul className="mt-4 grid gap-3 sm:grid-cols-3">
                    {opcoesImovel.map((c) => {
                      const i = imovelPorCodigo(c)!
                      return (
                        <li key={c}>
                          <button type="button" aria-pressed={codigo === c} onClick={() => setCodigo(c)} className={`w-full overflow-hidden rounded-[3px] border text-left ${codigo === c ? 'border-mare ring-2 ring-mare' : 'border-linha'}`}>
                            <Img foto={i.fotos[0]} decorativa sizes="200px" larguraMax={480} className="aspect-[4/3] w-full" />
                            <span className="block p-2">
                              <span className="block font-serif text-lg leading-tight text-petroleo">{i.nome}</span>
                              <span className="text-xs text-grafite-600">
                                {bairroLabel[i.bairro]}, {i.codigo}
                              </span>
                            </span>
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                )}
                {passo === 2 && imovel && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {[...faixas.filter((f) => f.finalidade === imovel.finalidade).map((f) => f.label), 'Prefiro conversar com o corretor'].map((f) => (
                      <button key={f} type="button" aria-pressed={faixa === f} onClick={() => setFaixa(f)} className={`min-h-11 rounded-full border px-4 text-sm ${faixa === f ? 'border-mare bg-mare text-branco' : 'border-linha hover:border-petroleo/50'}`}>
                        {f}
                      </button>
                    ))}
                  </div>
                )}
                {passo === 3 && (
                  <div className="mt-4 space-y-4">
                    <div className="flex flex-wrap gap-2" role="group" aria-label="Dia">
                      {[1, 2, 3, 4].map((n) => {
                        const iso = isoHoje(n)
                        return (
                          <button key={iso} type="button" aria-pressed={dia === iso} onClick={() => setDia(iso)} className={`min-h-11 rounded-[3px] border px-3 text-sm tabular-nums ${dia === iso ? 'border-mare bg-mare text-branco' : 'border-linha'}`}>
                            {dataNumerica(iso).slice(0, 5)}
                          </button>
                        )
                      })}
                    </div>
                    <div className="flex gap-2" role="group" aria-label="Turno">
                      {(['manha', 'tarde'] as Turno[]).map((t) => (
                        <button key={t} type="button" aria-pressed={turno === t} onClick={() => setTurno(t)} className={`min-h-11 flex-1 rounded-[3px] border text-sm ${turno === t ? 'border-mare bg-mare text-branco' : 'border-linha'}`}>
                          {turnoLabel[t]}
                        </button>
                      ))}
                    </div>
                    <Botao onClick={solicitar} disabled={!!leadId}>
                      {leadId ? 'Visita solicitada' : 'Solicitar visita'}
                    </Botao>
                    <p className="text-xs text-grafite-600">Na demonstração, o nome e o telefone são fictícios.</p>
                  </div>
                )}
                {passo === 4 && lead && <MiniPainel lead={lead} />}
                {passo === 5 && lead && (
                  <div className="mt-4">
                    <p className="text-sm text-grafite-600">Atualize a situação como o corretor faria. A visita só passa a Confirmada quando ele confirma.</p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {(
                        [
                          ['contato', 'Iniciar contato'],
                          ['confirmada', 'Confirmar visita'],
                          ['realizada', 'Marcar visita realizada'],
                        ] as const
                      ).map(([e, r]) => (
                        <Botao key={e} variante={lead.etapa === e ? 'primario' : 'secundario'} tamanho="sm" onClick={() => moverEtapa(lead.id, e, 'Corretor (demonstração)')}>
                          {r}
                        </Botao>
                      ))}
                    </div>
                    <ol className="mt-5 space-y-2 border-l border-linha pl-4 text-sm">
                      {[...lead.historico].reverse().slice(0, 4).map((h, n) => (
                        <li key={n}>
                          {h.texto} <span className="text-xs text-grafite-600">({h.autor})</span>
                        </li>
                      ))}
                    </ol>
                    <Link to={`/painel?destaque=${lead.id}`} className="mt-4 inline-flex min-h-11 items-center text-mare underline underline-offset-4">
                      Abrir o painel completo
                    </Link>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          <aside aria-label="Dados da solicitação" className="rounded-[4px] border border-branco/15 p-4 text-sm">
            <p className="text-branco/70">Dados que viajam com o pedido</p>
            <dl className="mt-3 space-y-2">
              {dados.map(([k, v]) => (
                <motion.div key={k} layout className="rounded-[3px] bg-branco/5 px-3 py-2">
                  <dt className="text-xs text-branco/55">{k}</dt>
                  <dd className={v ? 'text-branco' : 'text-branco/30'}>
                    <AnimatePresence mode="wait">
                      <motion.span key={v ?? 'vazio'} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} className="block">
                        {v ?? 'aguardando'}
                      </motion.span>
                    </AnimatePresence>
                  </dd>
                </motion.div>
              ))}
            </dl>
          </aside>
        </div>
        <div className="mt-6 flex justify-between">
          <Botao variante="contorno-claro" tamanho="sm" disabled={passo === 0} onClick={() => setPasso((p) => p - 1)}>
            Passo anterior
          </Botao>
          {passo < 5 && passo !== 3 && passo !== 0 && (
            <Botao variante="claro" tamanho="sm" disabled={!pode} onClick={() => setPasso((p) => p + 1)}>
              Próximo passo
            </Botao>
          )}
          {passo === 5 && (
            <Botao
              variante="claro"
              tamanho="sm"
              onClick={() => {
                setPasso(0)
                setCodigo(null)
                setFaixa(null)
                setLeadId(null)
              }}
            >
              Recomeçar
            </Botao>
          )}
        </div>
      </div>
    </div>
  )
}

function Fluxo({ ativo }: { ativo: number }) {
  return (
    <LayoutGroup>
      <ol className="relative grid grid-cols-5 gap-2" aria-label="Fluxo dos dados">
        <span className="absolute left-[10%] right-[10%] top-6 h-px bg-branco/20" aria-hidden="true" />
        {nos.map(({ rotulo, icone: I }, n) => (
          <li key={rotulo} className="relative flex flex-col items-center text-center" aria-current={n === ativo ? 'true' : undefined}>
            <span className={`relative z-10 grid h-12 w-12 place-items-center rounded-full border transition-colors duration-500 ${n <= ativo ? 'border-champagne bg-petroleo-900 text-champagne' : 'border-branco/25 bg-petroleo text-branco/45'}`}>
              <I className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
              {n === ativo && <motion.span layoutId="pacote" className="absolute -inset-1.5 rounded-full border-2 border-champagne" transition={{ type: 'spring', stiffness: 120, damping: 18 }} />}
            </span>
            <span className={`mt-2 text-xs ${n <= ativo ? 'text-branco' : 'text-branco/45'}`}>{rotulo}</span>
          </li>
        ))}
      </ol>
    </LayoutGroup>
  )
}

function MiniPainel({ lead }: { lead: Lead }) {
  const { leads } = useApp()
  const outros = leads.filter((l) => l.ficticio).slice(0, 2)
  return (
    <div className="mt-4 relative overflow-x-auto">
      <table className="w-full min-w-[26rem] text-left text-sm">
        <thead className="text-xs text-grafite-600">
          <tr>
            <th className="py-2 font-medium">Nome</th>
            <th className="py-2 font-medium">Imóvel</th>
            <th className="py-2 font-medium">Turno</th>
            <th className="py-2 font-medium">Situação</th>
          </tr>
        </thead>
        <tbody>
          {[lead, ...outros].map((l) => (
            <motion.tr key={l.id} initial={l.id === lead.id ? { backgroundColor: 'rgb(215 231 232)' } : false} animate={{ backgroundColor: 'rgba(0,0,0,0)' }} transition={{ duration: 2.5 }} className="border-t border-linha">
              <td className="py-2 pr-2">{l.nome}</td>
              <td className="py-2 pr-2">{l.imovelCodigo}</td>
              <td className="py-2 pr-2">{turnoLabel[l.turno]}</td>
              <td className="py-2">{statusVisitaLabel[statusVisita(l.etapa)]}</td>
            </motion.tr>
          ))}
        </tbody>
      </table>
      <p className="mt-3 text-xs text-grafite-600">O pedido chega com imóvel, faixa, dia e turno: o corretor não precisa repetir as perguntas básicas.</p>
    </div>
  )
}
