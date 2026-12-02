import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ChevronRight, Download, KanbanSquare, MessageCircle, RotateCcw, Search, ShieldAlert, Table2, X } from 'lucide-react'
import { useApp } from '../store/AppStore'
import { corretores } from '../data/demoLeads'
import { imovelPorCodigo } from '../data/properties'
import type { EtapaPipeline, Lead } from '../data/types'
import { usePagina } from '../hooks/usePagina'
import { etapaLabel, etapas, statusVisita, statusVisitaLabel, turnoLabel, modalidadeLabel } from '../lib/labels'
import { dataNumerica, normalizar } from '../lib/format'
import { linkWhatsApp } from '../lib/whatsapp'
import { Botao } from '../components/ui/Botao'
import { Dialogo } from '../components/ui/Dialogo'

const corEtapa: Record<EtapaPipeline, string> = {
  novo: 'bg-champagne/25 text-champagne-700',
  contato: 'bg-mare-100 text-mare-700',
  confirmada: 'bg-mare text-branco',
  realizada: 'bg-petroleo text-branco',
  negociacao: 'bg-areia text-petroleo',
  concluido: 'bg-sucesso/15 text-sucesso',
  perdido: 'bg-erro/10 text-erro',
}

/** Exportação com proteção contra injeção de fórmulas em planilhas. */
function exportarCsv(leads: Lead[]) {
  const seguro = (v: string) => {
    const s = /^[=+\-@\t\r]/.test(v) ? `'${v}` : v
    return `"${s.replace(/"/g, '""')}"`
  }
  const cab = ['Nome', 'Imóvel', 'Faixa de investimento', 'Data preferida', 'Turno', 'Telefone', 'Etapa', 'Situação da visita', 'Corretor']
  const linhas = leads.map((l) =>
    [l.nome, l.imovelCodigo, l.faixaInvestimento, dataNumerica(l.dataPreferida), turnoLabel[l.turno], l.whatsapp, etapaLabel[l.etapa], statusVisitaLabel[statusVisita(l.etapa)], l.corretor ?? ''].map(seguro).join(';'),
  )
  const blob = new Blob(['﻿' + [cab.map(seguro).join(';'), ...linhas].join('\n')], { type: 'text/csv;charset=utf-8' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = 'interessados-prumar-demo.csv'
  a.click()
  URL.revokeObjectURL(a.href)
}

export default function Painel() {
  usePagina('Painel comercial (demonstração)', { indexar: false })
  const { leads, moverEtapa, atribuirCorretor, restaurarDemo, avisar } = useApp()
  const [params] = useSearchParams()
  const destaque = params.get('destaque')
  const [eu, setEu] = useState(corretores[0])
  const [visao, setVisao] = useState<'tabela' | 'pipeline'>('tabela')
  const [busca, setBusca] = useState('')
  const [fEtapa, setFEtapa] = useState<EtapaPipeline | ''>('')
  const [fCorretor, setFCorretor] = useState('')
  const [aberto, setAberto] = useState<string | null>(null)

  useEffect(() => {
    if (destaque) document.getElementById(`lead-${destaque}`)?.scrollIntoView({ block: 'center' })
  }, [destaque])

  const filtrados = useMemo(() => {
    const t = normalizar(busca)
    const tDig = busca.replace(/\D/g, '')
    return leads.filter(
      (l) =>
        (!t || normalizar(`${l.nome} ${l.imovelCodigo}`).includes(t) || (tDig.length > 2 && l.whatsapp.replace(/\D/g, '').includes(tDig))) &&
        (!fEtapa || l.etapa === fEtapa) &&
        (!fCorretor || (fCorretor === 'sem' ? !l.corretor : l.corretor === fCorretor)),
    )
  }, [leads, busca, fEtapa, fCorretor])

  const conta = (f: (l: Lead) => boolean) => leads.filter(f).length
  const kpis = [
    { rotulo: 'Solicitações recebidas', valor: leads.length, apoio: 'Total no período de demonstração' },
    { rotulo: 'Aguardando contato', valor: conta((l) => l.etapa === 'novo'), apoio: 'Novos interessados sem retorno' },
    { rotulo: 'Visitas em negociação', valor: conta((l) => l.etapa === 'contato'), apoio: 'Contato iniciado, data a combinar' },
    { rotulo: 'Visitas confirmadas', valor: conta((l) => statusVisita(l.etapa) === 'confirmada'), apoio: 'Dia e turno confirmados' },
    { rotulo: 'Visitas realizadas', valor: conta((l) => statusVisita(l.etapa) === 'realizada'), apoio: 'Incluindo negociações e concluídos' },
  ]

  const mover = (l: Lead, e: EtapaPipeline) => {
    moverEtapa(l.id, e, eu)
    avisar(`${l.nome.split(' ')[0]}: ${etapaLabel[e]}`)
  }
  const leadAberto = leads.find((l) => l.id === aberto) ?? null

  return (
    <div className="min-h-screen bg-areia-50 pb-24 pt-24">
      <div className="mx-auto max-w-[90rem] px-5 sm:px-8">
        <div role="note" className="flex gap-3 rounded-[3px] border border-aviso/30 bg-[#fbf3e2] p-4 text-sm text-grafite">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-aviso" aria-hidden="true" />
          <p>
            <strong className="font-medium">Demonstração interna, sem login.</strong> Nomes, telefones e corretores são fictícios. Na versão final, o painel exige
            autenticação individual, permissões por corretor, API segura e registro de acessos, conforme a LGPD.
          </p>
        </div>

        <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="display text-[clamp(2.25rem,4.5vw,3.75rem)] text-petroleo">Painel comercial</h1>
            <p className="mt-1 text-grafite-600">Interessados, visitas e etapas de cada atendimento.</p>
          </div>
          <div className="flex flex-wrap items-end gap-3">
            <div>
              <label htmlFor="eu" className="block text-xs text-grafite-600">
                Atuando como (fictício)
              </label>
              <select id="eu" className="campo mt-1 min-h-10 w-auto py-1.5 text-sm" value={eu} onChange={(e) => setEu(e.target.value)}>
                {corretores.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <Botao variante="secundario" tamanho="sm" onClick={() => exportarCsv(filtrados)}>
              <Download className="h-4 w-4" /> Exportar CSV
            </Botao>
            <Botao variante="texto" tamanho="sm" onClick={restaurarDemo}>
              <RotateCcw className="h-4 w-4" /> Restaurar demonstração
            </Botao>
          </div>
        </div>

        <ul className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-[3px] bg-linha md:grid-cols-5">
          {kpis.map((k) => (
            <li key={k.rotulo} className="bg-white p-5 last:col-span-2 md:last:col-span-1">
              <p className="text-sm text-grafite-600">{k.rotulo}</p>
              <p className="mt-2 font-serif text-[2.5rem] leading-none tabular-nums text-petroleo">{k.valor}</p>
              <p className="mt-2 text-xs text-grafite-600">{k.apoio}</p>
            </li>
          ))}
        </ul>

        <div className="mt-8 flex flex-wrap items-end gap-3">
          <div className="relative min-w-[15rem] flex-1">
            <label htmlFor="busca" className="text-xs text-grafite-600">
              Pesquisar
            </label>
            <Search className="pointer-events-none absolute bottom-3.5 left-3 h-4 w-4 text-grafite-600" aria-hidden="true" />
            <input id="busca" className="campo mt-1 pl-9" placeholder="Nome, código do imóvel ou telefone" value={busca} onChange={(e) => setBusca(e.target.value)} />
          </div>
          <div>
            <label htmlFor="f-etapa" className="text-xs text-grafite-600">
              Etapa
            </label>
            <select id="f-etapa" className="campo mt-1" value={fEtapa} onChange={(e) => setFEtapa(e.target.value as EtapaPipeline | '')}>
              <option value="">Todas</option>
              {etapas.map((e) => (
                <option key={e} value={e}>
                  {etapaLabel[e]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="f-corretor" className="text-xs text-grafite-600">
              Corretor
            </label>
            <select id="f-corretor" className="campo mt-1" value={fCorretor} onChange={(e) => setFCorretor(e.target.value)}>
              <option value="">Todos</option>
              <option value="sem">Sem corretor</option>
              {corretores.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          <div role="group" aria-label="Visualização" className="flex rounded-[4px] border border-linha bg-white p-0.5">
            {(
              [
                ['tabela', 'Tabela', Table2],
                ['pipeline', 'Pipeline', KanbanSquare],
              ] as const
            ).map(([v, r, I]) => (
              <button key={v} type="button" aria-pressed={visao === v} onClick={() => setVisao(v)} className={`inline-flex min-h-11 items-center gap-1.5 rounded-[3px] px-3 text-sm ${visao === v ? 'bg-petroleo text-branco' : 'text-grafite-600'}`}>
                <I className="h-4 w-4" aria-hidden="true" /> {r}
              </button>
            ))}
          </div>
        </div>
        <p className="mt-3 text-sm text-grafite-600" aria-live="polite">
          {filtrados.length} de {leads.length} interessados
        </p>

        {visao === 'tabela' ? (
          <Tabela leads={filtrados} destaque={destaque} mover={mover} atribuir={(l, c) => atribuirCorretor(l.id, c, eu)} abrir={setAberto} />
        ) : (
          <Pipeline leads={filtrados} mover={mover} abrir={setAberto} />
        )}
        {filtrados.length === 0 && (
          <div className="mt-6 rounded-[3px] border border-dashed border-linha bg-white px-6 py-12 text-center">
            <p className="font-serif text-xl text-petroleo">Nenhum interessado com esses filtros</p>
            <button
              type="button"
              className="mt-3 text-sm text-mare underline underline-offset-4"
              onClick={() => {
                setBusca('')
                setFEtapa('')
                setFCorretor('')
              }}
            >
              Limpar filtros
            </button>
          </div>
        )}
      </div>

      <Dialogo aberto={!!leadAberto} aoFechar={() => setAberto(null)} rotulo="Detalhes do interessado" className="h-[100dvh] w-screen sm:ml-auto sm:mr-0 sm:w-[30rem]">
        {leadAberto && <Detalhe lead={leadAberto} eu={eu} mover={mover} atribuir={(c) => atribuirCorretor(leadAberto.id, c, eu)} fechar={() => setAberto(null)} />}
      </Dialogo>
    </div>
  )
}

function SeletorEtapa({ lead, mover, id }: { lead: Lead; mover: (l: Lead, e: EtapaPipeline) => void; id: string }) {
  return (
    <>
      <label htmlFor={id} className="sr-only">
        Etapa de {lead.nome}
      </label>
      <select id={id} value={lead.etapa} onChange={(e) => mover(lead, e.target.value as EtapaPipeline)} className={`min-h-9 cursor-pointer rounded-full border-0 py-1 pl-3 pr-7 text-xs font-medium ${corEtapa[lead.etapa]}`}>
        {etapas.map((e) => (
          <option key={e} value={e} className="bg-white text-grafite">
            {etapaLabel[e]}
          </option>
        ))}
      </select>
    </>
  )
}

function SeloVisita({ lead }: { lead: Lead }) {
  const s = statusVisita(lead.etapa)
  return (
    <span className={`text-xs ${s === 'confirmada' ? 'text-mare' : s === 'solicitada' ? 'text-champagne-700' : 'text-grafite-600'}`}>
      Visita {statusVisitaLabel[s].toLowerCase()}
    </span>
  )
}

function Tabela({ leads, destaque, mover, atribuir, abrir }: { leads: Lead[]; destaque: string | null; mover: (l: Lead, e: EtapaPipeline) => void; atribuir: (l: Lead, c: string | null) => void; abrir: (id: string) => void }) {
  return (
    <>
      <div className="mt-4 hidden relative overflow-x-auto rounded-[3px] border border-linha bg-white md:block">
        <table className="w-full min-w-[68rem] border-collapse text-left text-sm">
          <caption className="sr-only">Interessados e solicitações de visita</caption>
          <thead className="sticky top-0 bg-white text-grafite-600">
            <tr className="border-b border-linha">
              {['Nome', 'Imóvel', 'Investimento', 'Data solicitada', 'Turno', 'Telefone', 'Etapa', 'Corretor', ''].map((h, n) => (
                <th key={n} scope="col" className="whitespace-nowrap px-4 py-3 font-medium">
                  {h || <span className="sr-only">Ações</span>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {leads.map((l) => (
              <tr id={`lead-${l.id}`} key={l.id} className={`border-b border-linha last:border-0 ${l.id === destaque ? 'bg-mare-100/50 outline outline-2 -outline-offset-2 outline-mare' : 'hover:bg-areia-50'}`}>
                <th scope="row" className="px-4 py-3 font-normal">
                  <span className="whitespace-nowrap font-medium text-petroleo">{l.nome}</span>
                  {!l.ficticio && <span className="ml-2 rounded-full bg-mare px-2 py-0.5 text-[0.6875rem] text-branco">nesta sessão</span>}
                  <span className="block text-xs text-grafite-600">via {l.origem === 'assistente' ? 'Assistente' : 'site'}</span>
                </th>
                <td className="px-4 py-3">
                  <Link to={`/imovel/${l.imovelCodigo}`} className="inline-block whitespace-nowrap py-1 text-mare underline underline-offset-2">
                    {l.imovelCodigo}
                  </Link>
                </td>
                <td className="whitespace-nowrap px-4 py-3">{l.faixaInvestimento}</td>
                <td className="whitespace-nowrap px-4 py-3 tabular-nums">
                  {dataNumerica(l.dataPreferida)}
                  <span className="block">
                    <SeloVisita lead={l} />
                  </span>
                </td>
                <td className="px-4 py-3">{turnoLabel[l.turno]}</td>
                <td className="whitespace-nowrap px-4 py-3 tabular-nums">{l.whatsapp}</td>
                <td className="px-4 py-3">
                  <SeletorEtapa lead={l} mover={mover} id={`etapa-${l.id}`} />
                </td>
                <td className="px-4 py-3">
                  <label htmlFor={`cor-${l.id}`} className="sr-only">
                    Corretor de {l.nome}
                  </label>
                  <select id={`cor-${l.id}`} value={l.corretor ?? ''} onChange={(e) => atribuir(l, e.target.value || null)} className="min-h-9 rounded-[3px] border border-linha bg-white px-2 text-sm">
                    <option value="">Sem corretor</option>
                    {corretores.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-3">
                  <button type="button" onClick={() => abrir(l.id)} className="inline-flex min-h-9 items-center gap-1 whitespace-nowrap text-mare hover:underline">
                    Histórico <ChevronRight className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="mt-4 space-y-3 md:hidden">
        {leads.map((l) => (
          <li id={`lead-${l.id}`} key={l.id} className={`rounded-[3px] border bg-white p-4 ${l.id === destaque ? 'border-mare ring-2 ring-mare' : 'border-linha'}`}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-medium text-petroleo">{l.nome}</p>
                <p className="text-xs text-grafite-600">
                  {l.imovelCodigo}, {l.faixaInvestimento}
                </p>
              </div>
              <SeletorEtapa lead={l} mover={mover} id={`etapa-m-${l.id}`} />
            </div>
            <p className="mt-2 text-sm">
              {dataNumerica(l.dataPreferida)}, {turnoLabel[l.turno].toLowerCase()}. <SeloVisita lead={l} />
            </p>
            <div className="mt-2 flex items-center justify-between text-sm">
              <span className="text-grafite-600">{l.corretor ?? 'Sem corretor'}</span>
              <button type="button" onClick={() => abrir(l.id)} className="min-h-10 text-mare underline underline-offset-2">
                Ver histórico
              </button>
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}

function Pipeline({ leads, mover, abrir }: { leads: Lead[]; mover: (l: Lead, e: EtapaPipeline) => void; abrir: (id: string) => void }) {
  return (
    <div className="sem-barra -mx-5 mt-4 relative overflow-x-auto px-5 pb-4 sm:-mx-8 sm:px-8">
      <ol className="flex min-w-max gap-3">
        {etapas.map((e) => {
          const col = leads.filter((l) => l.etapa === e)
          return (
            <li key={e} className="w-64 shrink-0 rounded-[3px] bg-white/70 p-3" aria-label={`${etapaLabel[e]}, ${col.length}`}>
              <h2 className="flex items-center justify-between px-1 text-sm font-medium text-petroleo">
                {etapaLabel[e]} <span className="tabular-nums text-grafite-600">{col.length}</span>
              </h2>
              <ul className="mt-3 space-y-2">
                {col.map((l) => {
                  const idx = etapas.indexOf(l.etapa)
                  return (
                    <li key={l.id} className="rounded-[3px] border border-linha bg-white p-3 text-sm shadow-[0_1px_0_rgb(17_38_45/0.04)]">
                      <button type="button" onClick={() => abrir(l.id)} className="text-left font-medium text-petroleo hover:text-mare">
                        {l.nome}
                      </button>
                      <p className="text-xs text-grafite-600">
                        {l.imovelCodigo}, {dataNumerica(l.dataPreferida)}, {turnoLabel[l.turno].toLowerCase()}
                      </p>
                      <p className="mt-1 text-xs text-grafite-600">{l.corretor ?? 'Sem corretor'}</p>
                      <div className="mt-2 flex gap-1">
                        <button type="button" disabled={idx === 0} onClick={() => mover(l, etapas[idx - 1])} className="min-h-8 flex-1 rounded-[3px] border border-linha text-xs disabled:opacity-40" aria-label={`Voltar ${l.nome} para ${idx > 0 ? etapaLabel[etapas[idx - 1]] : ''}`}>
                          Voltar
                        </button>
                        <button type="button" disabled={idx >= etapas.length - 2} onClick={() => mover(l, etapas[idx + 1])} className="min-h-8 flex-1 rounded-[3px] bg-petroleo text-xs text-branco disabled:opacity-40" aria-label={`Avançar ${l.nome} para ${etapaLabel[etapas[idx + 1]]}`}>
                          Avançar
                        </button>
                      </div>
                    </li>
                  )
                })}
                {col.length === 0 && <li className="rounded-[3px] border border-dashed border-linha p-3 text-center text-xs text-grafite-600">Nenhum</li>}
              </ul>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

function Detalhe({ lead: l, eu, mover, atribuir, fechar }: { lead: Lead; eu: string; mover: (l: Lead, e: EtapaPipeline) => void; atribuir: (c: string | null) => void; fechar: () => void }) {
  const { registrarNota } = useApp()
  const [nota, setNota] = useState('')
  const imovel = imovelPorCodigo(l.imovelCodigo)
  const enviarNota = (e: FormEvent) => {
    e.preventDefault()
    const t = nota.trim().slice(0, 280)
    if (!t) return
    registrarNota(l.id, t, eu)
    setNota('')
  }
  return (
    <div className="flex h-full flex-col bg-white">
      <div className="flex items-start justify-between border-b border-linha px-5 py-4">
        <div>
          <h2 className="font-serif text-2xl text-petroleo">{l.nome}</h2>
          <p className="text-sm text-grafite-600">{l.ficticio ? 'Registro fictício de demonstração' : 'Criado nesta sessão (só em memória)'}</p>
        </div>
        <button type="button" onClick={fechar} className="grid h-11 w-11 place-items-center rounded-full hover:bg-areia" aria-label="Fechar detalhes" autoFocus>
          <X className="h-5 w-5" />
        </button>
      </div>
      <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
        <dl className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <dt className="text-grafite-600">Imóvel</dt>
            <dd>
              {l.imovelCodigo}
              {imovel ? `, ${imovel.nome}` : ''}
            </dd>
          </div>
          <div>
            <dt className="text-grafite-600">Investimento</dt>
            <dd>{l.faixaInvestimento}</dd>
          </div>
          <div>
            <dt className="text-grafite-600">Preferência</dt>
            <dd>
              {dataNumerica(l.dataPreferida)}, {turnoLabel[l.turno].toLowerCase()}
            </dd>
          </div>
          <div>
            <dt className="text-grafite-600">Modalidade</dt>
            <dd>{modalidadeLabel[l.modalidade]}</dd>
          </div>
          <div>
            <dt className="text-grafite-600">WhatsApp</dt>
            <dd className="tabular-nums">{l.whatsapp}</dd>
          </div>
          <div>
            <dt className="text-grafite-600">Situação da visita</dt>
            <dd>{statusVisitaLabel[statusVisita(l.etapa)]}</dd>
          </div>
          {l.observacoes && (
            <div className="col-span-2">
              <dt className="text-grafite-600">Observações</dt>
              <dd>{l.observacoes}</dd>
            </div>
          )}
        </dl>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="d-etapa" className="text-xs text-grafite-600">
              Etapa
            </label>
            <select id="d-etapa" className="campo mt-1" value={l.etapa} onChange={(e) => mover(l, e.target.value as EtapaPipeline)}>
              {etapas.map((e) => (
                <option key={e} value={e}>
                  {etapaLabel[e]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="d-cor" className="text-xs text-grafite-600">
              Corretor
            </label>
            <select id="d-cor" className="campo mt-1" value={l.corretor ?? ''} onChange={(e) => atribuir(e.target.value || null)}>
              <option value="">Sem corretor</option>
              {corretores.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>
        {l.ficticio ? (
          <p className="text-xs text-grafite-600">Telefone fictício: o atalho para o WhatsApp fica desativado nos registros de demonstração.</p>
        ) : (
          <a
            href={linkWhatsApp(`Olá, ${l.nome.split(' ')[0]}! Aqui é ${eu}, da PruMar. Recebi seu pedido de visita ao imóvel ${l.imovelCodigo}.`, `55${l.whatsapp.replace(/\D/g, '')}`)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 rounded-[3px] bg-mare px-4 text-sm text-branco"
          >
            <MessageCircle className="h-4 w-4" /> Iniciar conversa no WhatsApp
          </a>
        )}
        <section aria-labelledby="hist">
          <h3 id="hist" className="font-serif text-xl text-petroleo">
            Histórico
          </h3>
          <form onSubmit={enviarNota} className="mt-3 flex gap-2">
            <label htmlFor="nota" className="sr-only">
              Registrar ação
            </label>
            <input id="nota" className="campo min-h-11 flex-1" maxLength={280} placeholder="Ex.: liguei, retorno amanhã" value={nota} onChange={(e) => setNota(e.target.value)} />
            <Botao type="submit" tamanho="sm" disabled={!nota.trim()}>
              Registrar
            </Botao>
          </form>
          <ol className="mt-5 space-y-4 border-l border-linha pl-5">
            {[...l.historico].reverse().map((h, n) => (
              <li key={n} className="relative">
                <span className="absolute -left-[1.6rem] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-mare" aria-hidden="true" />
                <p className="text-sm">{h.texto}</p>
                <p className="text-xs text-grafite-600">
                  {dataNumerica(h.em)} às {h.em.slice(11, 16)}, {h.autor}
                </p>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  )
}
