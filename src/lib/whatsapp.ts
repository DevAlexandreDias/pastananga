import { prumar } from '../config/site'
import type { Modalidade, Turno } from '../data/types'
import { bairroLabel, modalidadeLabel, turnoLabel } from './labels'
import type { BairroSlug } from '../data/types'
import { dataNumerica } from './format'

/** Link oficial do WhatsApp com texto pré-preenchido (sempre codificado). */
export const linkWhatsApp = (texto: string, numero: string = prumar.whatsapp) =>
  `https://wa.me/${numero.replace(/\D/g, '')}?text=${encodeURIComponent(texto)}`

export interface DadosVisita {
  nome: string
  imovelNome: string
  codigo: string
  bairro: BairroSlug
  faixa: string
  turno: Turno
  data: string
  modalidade: Modalidade
  observacoes?: string
}

/** Mensagem no formato combinado no briefing. Remove quebras e limita tamanho dos campos livres. */
export function mensagemVisita(d: DadosVisita) {
  const limpo = (s: string, max = 300) => s.replace(/\s+/g, ' ').trim().slice(0, max)
  const linhas = [
    `Olá! Tenho interesse em conhecer o imóvel ${limpo(d.imovelNome, 80)}, referência ${d.codigo}, localizado em ${bairroLabel[d.bairro]}. Minha faixa de investimento é ${limpo(d.faixa, 60)} e tenho preferência pelo turno da ${turnoLabel[d.turno].toLowerCase()}, no dia ${dataNumerica(d.data)}. Gostaria de confirmar a possibilidade de visita.`,
    '',
    `Modalidade: ${modalidadeLabel[d.modalidade]}`,
    `Nome: ${limpo(d.nome, 80)}`,
  ]
  if (d.observacoes?.trim()) linhas.push(`Observações: ${limpo(d.observacoes)}`)
  return linhas.join('\n')
}

export const mensagemAtendimento = (contexto?: string) =>
  contexto
    ? `Olá! Vim pelo site da PruMar e gostaria de falar com um corretor. ${contexto}`
    : 'Olá! Vim pelo site da PruMar e gostaria de falar com um corretor.'
