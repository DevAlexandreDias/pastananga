import type { BairroSlug, Caracteristica, EtapaPipeline, StatusComercial, StatusVisita, TipoImovel, Turno, Modalidade, Finalidade } from '../data/types'

export const tipoLabel: Record<TipoImovel, string> = {
  apartamento: 'Apartamento',
  casa: 'Casa',
  studio: 'Studio',
  cobertura: 'Cobertura',
  comercial: 'Comercial',
}
export const finalidadeLabel: Record<Finalidade, string> = { venda: 'Comprar', aluguel: 'Alugar' }
export const bairroLabel: Record<BairroSlug, string> = {
  tambau: 'Tambaú',
  'cabo-branco': 'Cabo Branco',
  manaira: 'Manaíra',
  bessa: 'Bessa',
  altiplano: 'Altiplano',
}
export const statusLabel: Record<StatusComercial, string> = {
  pronto: 'Pronto para morar',
  lancamento: 'Lançamento',
  'em-obras': 'Em obras',
  'disponivel-locacao': 'Para locação',
}
export const caracteristicaLabel: Record<Caracteristica, string> = {
  'vista-mar': 'Vista para o mar',
  varanda: 'Varanda',
  lazer: 'Área de lazer',
  'perto-praia': 'Perto da praia',
  'boa-localizacao': 'Boa localização',
  mobiliado: 'Mobiliado',
  'piscina-privativa': 'Piscina privativa',
}
export const etapaLabel: Record<EtapaPipeline, string> = {
  novo: 'Novo interessado',
  contato: 'Contato iniciado',
  confirmada: 'Visita confirmada',
  realizada: 'Visita realizada',
  negociacao: 'Negociação',
  concluido: 'Concluído',
  perdido: 'Perdido',
}
export const etapas: EtapaPipeline[] = ['novo', 'contato', 'confirmada', 'realizada', 'negociacao', 'concluido', 'perdido']

export const statusVisitaLabel: Record<StatusVisita, string> = {
  solicitada: 'Solicitada',
  confirmada: 'Confirmada',
  realizada: 'Realizada',
  cancelada: 'Não realizada',
}
/** A visita só é "Confirmada" quando um corretor confirma no painel. */
export function statusVisita(etapa: EtapaPipeline): StatusVisita {
  if (etapa === 'novo' || etapa === 'contato') return 'solicitada'
  if (etapa === 'confirmada') return 'confirmada'
  if (etapa === 'perdido') return 'cancelada'
  return 'realizada'
}
export const turnoLabel: Record<Turno, string> = { manha: 'Manhã', tarde: 'Tarde' }
export const modalidadeLabel: Record<Modalidade, string> = { presencial: 'Visita presencial', remoto: 'Atendimento remoto (vídeo)' }
