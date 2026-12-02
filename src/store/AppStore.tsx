import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { EtapaPipeline, Lead, Modalidade, Turno } from '../data/types'
import { gerarLeadsDemo } from '../data/demoLeads'
import { etapaLabel } from '../lib/labels'

/**
 * Estado do protótipo.
 * - Favoritos e comparação: localStorage (só códigos de imóveis, sem dados pessoais).
 * - Leads fictícios do painel: alterações de etapa/corretor ficam no localStorage.
 * - Solicitações feitas nesta sessão: SOMENTE em memória. Somem ao recarregar,
 *   para não gravar dados pessoais reais no navegador.
 * Na implantação, leads vão para uma API autenticada (ver README).
 */

const K_FAV = 'prumar:favoritos'
const K_CMP = 'prumar:comparar'
const K_DEMO = 'prumar:painel-demo'
const MAX_COMPARAR = 3
const codigoValido = (x: unknown): x is string => typeof x === 'string' && /^PM-\d{4}$/.test(x)

function lerLista(chave: string, max: number): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(chave) ?? '[]')
    return Array.isArray(v) ? v.filter(codigoValido).slice(0, max) : []
  } catch {
    return []
  }
}
function gravar(chave: string, valor: unknown) {
  try {
    localStorage.setItem(chave, JSON.stringify(valor))
  } catch {
    /* armazenamento indisponível (modo privado): segue só em memória */
  }
}

type AjusteDemo = Record<string, Pick<Lead, 'etapa' | 'corretor' | 'historico'>>
const ETAPAS: EtapaPipeline[] = ['novo', 'contato', 'confirmada', 'realizada', 'negociacao', 'concluido', 'perdido']

function lerAjustes(): AjusteDemo {
  try {
    const v = JSON.parse(localStorage.getItem(K_DEMO) ?? '{}')
    if (!v || typeof v !== 'object' || Array.isArray(v)) return {}
    const ok: AjusteDemo = {}
    for (const [id, a] of Object.entries(v as Record<string, unknown>)) {
      const x = a as Partial<Lead>
      if (/^demo-\d+$/.test(id) && x && ETAPAS.includes(x.etapa as EtapaPipeline) && Array.isArray(x.historico))
        ok[id] = { etapa: x.etapa as EtapaPipeline, corretor: typeof x.corretor === 'string' ? x.corretor : null, historico: x.historico.slice(0, 50) }
    }
    return ok
  } catch {
    return {}
  }
}

export interface NovaSolicitacao {
  nome: string
  whatsapp: string
  email?: string
  imovelCodigo: string
  faixaInvestimento: string
  dataPreferida: string
  turno: Turno
  modalidade: Modalidade
  observacoes?: string
  origem: Lead['origem']
}

interface Toast {
  id: number
  texto: string
}

interface Store {
  favoritos: string[]
  alternarFavorito: (codigo: string) => void
  comparar: string[]
  alternarComparar: (codigo: string) => boolean
  limparComparar: () => void
  leads: Lead[]
  criarSolicitacao: (s: NovaSolicitacao) => Lead
  moverEtapa: (id: string, etapa: EtapaPipeline, autor: string) => void
  atribuirCorretor: (id: string, corretor: string | null, autor: string) => void
  registrarNota: (id: string, texto: string, autor: string) => void
  restaurarDemo: () => void
  avisar: (texto: string) => void
  toasts: Toast[]
}

const Ctx = createContext<Store | null>(null)

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [favoritos, setFavoritos] = useState(() => lerLista(K_FAV, 50))
  const [comparar, setComparar] = useState(() => lerLista(K_CMP, MAX_COMPARAR))
  const [demo, setDemo] = useState<Lead[]>(() => {
    const ajustes = lerAjustes()
    return gerarLeadsDemo().map((l) => (ajustes[l.id] ? { ...l, ...ajustes[l.id] } : l))
  })
  const [sessao, setSessao] = useState<Lead[]>([])
  const [toasts, setToasts] = useState<Toast[]>([])
  const seq = useRef(0)

  useEffect(() => gravar(K_FAV, favoritos), [favoritos])
  useEffect(() => gravar(K_CMP, comparar), [comparar])
  useEffect(() => {
    const ajustes: AjusteDemo = {}
    demo.forEach((l) => (ajustes[l.id] = { etapa: l.etapa, corretor: l.corretor, historico: l.historico }))
    gravar(K_DEMO, ajustes)
  }, [demo])

  const avisar = useCallback((texto: string) => {
    const id = ++seq.current
    setToasts((t) => [...t.slice(-2), { id, texto }])
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200)
  }, [])

  const alternarFavorito = useCallback(
    (codigo: string) => {
      const tem = favoritos.includes(codigo)
      setFavoritos((f) => (tem ? f.filter((x) => x !== codigo) : f.includes(codigo) ? f : [...f, codigo]))
      avisar(tem ? `${codigo} removido dos favoritos` : `${codigo} salvo nos favoritos`)
    },
    [favoritos, avisar],
  )

  const alternarComparar = useCallback(
    (codigo: string) => {
      if (comparar.includes(codigo)) {
        setComparar((c) => c.filter((x) => x !== codigo))
        return true
      }
      if (comparar.length >= MAX_COMPARAR) {
        avisar('Você já escolheu 3 imóveis. Remova um para comparar outro.')
        return false
      }
      setComparar((c) => [...c, codigo])
      return true
    },
    [comparar, avisar],
  )

  const atualizar = useCallback((id: string, fn: (l: Lead) => Lead) => {
    const aplicar = (lista: Lead[]) => lista.map((l) => (l.id === id ? fn(l) : l))
    if (id.startsWith('demo-')) setDemo(aplicar)
    else setSessao(aplicar)
  }, [])

  const criarSolicitacao = useCallback((s: NovaSolicitacao) => {
    const agora = new Date().toISOString().slice(0, 19)
    const lead: Lead = {
      ...s,
      id: `sessao-${crypto.randomUUID()}`,
      etapa: 'novo',
      corretor: null,
      criadoEm: agora,
      ficticio: false,
      historico: [{ em: agora, autor: 'Site PruMar', texto: 'Solicitação de visita recebida pelo site.' }],
    }
    setSessao((l) => [lead, ...l])
    return lead
  }, [])

  const moverEtapa = useCallback(
    (id: string, etapa: EtapaPipeline, autor: string) =>
      atualizar(id, (l) =>
        l.etapa === etapa
          ? l
          : {
              ...l,
              etapa,
              historico: [
                ...l.historico,
                { em: new Date().toISOString().slice(0, 19), autor, texto: `Etapa alterada para "${etapaLabel[etapa]}".` },
              ],
            },
      ),
    [atualizar],
  )

  const atribuirCorretor = useCallback(
    (id: string, corretor: string | null, autor: string) =>
      atualizar(id, (l) => ({
        ...l,
        corretor,
        historico: [
          ...l.historico,
          { em: new Date().toISOString().slice(0, 19), autor, texto: corretor ? `Atribuído a ${corretor}.` : 'Corretor removido.' },
        ],
      })),
    [atualizar],
  )

  const registrarNota = useCallback(
    (id: string, texto: string, autor: string) =>
      atualizar(id, (l) => ({ ...l, historico: [...l.historico, { em: new Date().toISOString().slice(0, 19), autor, texto: texto.slice(0, 280) }] })),
    [atualizar],
  )

  const restaurarDemo = useCallback(() => {
    setDemo(gerarLeadsDemo())
    avisar('Dados de demonstração restaurados')
  }, [avisar])

  const leads = useMemo(() => [...sessao, ...demo], [sessao, demo])

  const valor = useMemo<Store>(
    () => ({
      favoritos,
      alternarFavorito,
      comparar,
      alternarComparar,
      limparComparar: () => setComparar([]),
      leads,
      criarSolicitacao,
      moverEtapa,
      atribuirCorretor,
      registrarNota,
      restaurarDemo,
      avisar,
      toasts,
    }),
    [favoritos, alternarFavorito, comparar, alternarComparar, leads, criarSolicitacao, moverEtapa, atribuirCorretor, registrarNota, restaurarDemo, avisar, toasts],
  )
  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>
}

export function useApp() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useApp fora do AppStoreProvider')
  return c
}
