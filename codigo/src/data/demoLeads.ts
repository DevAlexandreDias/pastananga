import type { EtapaPipeline, Lead, Modalidade, Turno } from './types'
import { isoHoje } from '../lib/format'

/**
 * DADOS FICTÍCIOS para o painel demonstrativo.
 * Nomes, telefones e corretores foram inventados para a demonstração e não
 * pertencem a clientes ou colaboradores reais. Telefones usam o prefixo
 * 9 0000, que não é atribuído a linhas reais.
 */
export const corretores = ['Marina Albuquerque', 'Rafael Montenegro', 'Lívia Costa']

const base: [string, string, string, number, number, Turno, Modalidade, EtapaPipeline, string | null][] = [
  // nome, código, faixa, criado (dias atrás), visita (dias à frente), turno, modalidade, etapa, corretor
  ['Ana Beatriz Ramos', 'PM-1042', 'R$ 1 a 2 milhões', 0, 3, 'manha', 'presencial', 'novo', null],
  ['Carlos Eduardo Lins', 'PM-1078', 'Até R$ 600 mil', 0, 2, 'tarde', 'remoto', 'novo', null],
  ['Fernanda Queiroga', 'PM-1094', 'R$ 4 mil a R$ 7 mil/mês', 1, 4, 'tarde', 'presencial', 'contato', 'Lívia Costa'],
  ['Gustavo Navarro', 'PM-1167', 'R$ 1 a 2 milhões', 1, 5, 'manha', 'presencial', 'contato', 'Rafael Montenegro'],
  ['Helena Vasconcelos', 'PM-1057', 'Acima de R$ 2 milhões', 2, 1, 'manha', 'presencial', 'confirmada', 'Marina Albuquerque'],
  ['Igor Medeiros', 'PM-1115', 'Até R$ 600 mil', 3, 2, 'tarde', 'remoto', 'confirmada', 'Rafael Montenegro'],
  ['Juliana Farias', 'PM-1081', 'R$ 600 mil a R$ 1 milhão', 6, -2, 'manha', 'presencial', 'realizada', 'Lívia Costa'],
  ['Leonardo Dantas', 'PM-1136', 'Acima de R$ 7 mil/mês', 8, -4, 'tarde', 'presencial', 'negociacao', 'Marina Albuquerque'],
  ['Mariana Cunha', 'PM-1102', 'R$ 600 mil a R$ 1 milhão', 12, -8, 'manha', 'presencial', 'concluido', 'Rafael Montenegro'],
  ['Otávio Brandão', 'PM-1148', 'R$ 4 mil a R$ 7 mil/mês', 9, -5, 'tarde', 'remoto', 'perdido', 'Lívia Costa'],
  ['Paula Arruda', 'PM-1123', 'Acima de R$ 2 milhões', 2, 6, 'tarde', 'presencial', 'novo', null],
  ['Ricardo Nóbrega', 'PM-1063', 'R$ 1 a 2 milhões', 4, 1, 'manha', 'presencial', 'contato', 'Marina Albuquerque'],
]

const historicoPorEtapa: Record<EtapaPipeline, string[]> = {
  novo: [],
  contato: ['Contato iniciado pelo WhatsApp.'],
  confirmada: ['Contato iniciado pelo WhatsApp.', 'Visita confirmada com o interessado.'],
  realizada: ['Contato iniciado pelo WhatsApp.', 'Visita confirmada com o interessado.', 'Visita realizada.'],
  negociacao: ['Contato iniciado pelo WhatsApp.', 'Visita confirmada.', 'Visita realizada.', 'Proposta em negociação.'],
  concluido: ['Contato iniciado.', 'Visita confirmada.', 'Visita realizada.', 'Proposta aceita.', 'Negócio concluído.'],
  perdido: ['Contato iniciado pelo WhatsApp.', 'Interessado optou por outro imóvel.'],
}

const carimbo = (diasAtras: number, hora: number) => `${isoHoje(-diasAtras)}T${String(hora).padStart(2, '0')}:15:00`

export function gerarLeadsDemo(): Lead[] {
  return base.map(([nome, codigo, faixa, criado, visita, turno, modalidade, etapa, corretor], n) => {
    const passos = historicoPorEtapa[etapa]
    return {
      id: `demo-${n + 1}`,
      nome,
      whatsapp: `(83) 90000-${String(101 + n).padStart(4, '0')}`,
      imovelCodigo: codigo,
      faixaInvestimento: faixa,
      dataPreferida: isoHoje(visita),
      turno,
      modalidade,
      etapa,
      corretor,
      origem: n % 3 === 0 ? 'assistente' : 'site',
      criadoEm: carimbo(criado, 9 + (n % 8)),
      ficticio: true,
      historico: [
        { em: carimbo(criado, 9 + (n % 8)), autor: 'Site PruMar', texto: 'Solicitação de visita recebida pelo site.' },
        ...passos.map((texto, k) => ({
          em: carimbo(Math.max(criado - k - 1, 0), 10 + k),
          autor: corretor ?? 'Equipe PruMar',
          texto,
        })),
      ],
    }
  })
}
