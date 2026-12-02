/**
 * Modelo de dados do catálogo. Os nomes seguem o vocabulário do mercado
 * imobiliário brasileiro para facilitar o mapeamento com o sistema que a
 * PruMar já usa (CRM/portal). `externalId` guarda o id de origem na integração.
 */

export type Finalidade = 'venda' | 'aluguel'
export type TipoImovel = 'apartamento' | 'casa' | 'studio' | 'cobertura' | 'comercial'
export type BairroSlug = 'tambau' | 'cabo-branco' | 'manaira' | 'bessa' | 'altiplano'
export type StatusComercial = 'pronto' | 'lancamento' | 'em-obras' | 'disponivel-locacao'
export type Caracteristica =
  | 'vista-mar'
  | 'varanda'
  | 'lazer'
  | 'perto-praia'
  | 'boa-localizacao'
  | 'mobiliado'
  | 'piscina-privativa'

export type Cena =
  | 'orla'
  | 'cidade'
  | 'torre'
  | 'casa'
  | 'sala'
  | 'cozinha'
  | 'quarto'
  | 'banheiro'
  | 'escritorio'
  | 'piscina'
  | 'varanda'
  | 'loja'

export interface Foto {
  /** tipo de cena, usado pelas ilustrações genéricas da prévia */
  cena: Cena
  /** id do arquivo no CDN do Unsplash (photo-...) */
  id: string
  alt: string
  autor: string
  /** local informado pelo fotógrafo no Unsplash, quando houver */
  local?: string
}

export interface Diferencial {
  titulo: string
  texto: string
}

export interface Imovel {
  id: string
  externalId?: string
  codigo: string
  nome: string
  finalidade: Finalidade
  tipo: TipoImovel
  categoria: 'imovel' | 'empreendimento'
  bairro: BairroSlug
  /** venda: valor total; aluguel: valor mensal. null = sob consulta */
  preco: number | null
  precoAPartirDe?: boolean
  condominio?: number | null
  iptu?: number | null
  area: number
  quartos: number
  suites: number
  banheiros: number
  vagas: number
  status: StatusComercial
  perfilInvestidor: boolean
  destaque: boolean
  caracteristicas: Caracteristica[]
  resumo: string
  descricao: string[]
  diferenciais: Diferencial[]
  fotos: Foto[]
  videoUrl?: string | null
  tourUrl?: string | null
  /** campos que a PruMar precisa confirmar antes de publicar */
  investimento?: {
    observacoes: string[]
  }
  atualizadoEm: string
  /** todos os imóveis deste protótipo são exemplos */
  ilustrativo: true
}

export interface Bairro {
  slug: BairroSlug
  nome: string
  resumo: string
  descricao: string
  destaques: string[]
  foto: Foto
  /** centro aproximado do bairro, para o mapa */
  coordenadas: { lat: number; lng: number }
}

/* ---------- Painel comercial ---------- */

export type EtapaPipeline =
  | 'novo'
  | 'contato'
  | 'confirmada'
  | 'realizada'
  | 'negociacao'
  | 'concluido'
  | 'perdido'

export type StatusVisita = 'solicitada' | 'confirmada' | 'realizada' | 'cancelada'
export type Turno = 'manha' | 'tarde'
export type Modalidade = 'presencial' | 'remoto'

export interface EventoHistorico {
  em: string
  autor: string
  texto: string
}

export interface Lead {
  id: string
  nome: string
  whatsapp: string
  email?: string
  imovelCodigo: string
  faixaInvestimento: string
  dataPreferida: string
  turno: Turno
  modalidade: Modalidade
  observacoes?: string
  etapa: EtapaPipeline
  corretor: string | null
  origem: 'site' | 'assistente' | 'demonstracao'
  criadoEm: string
  historico: EventoHistorico[]
  /** true = registro fictício de demonstração; false = criado nesta sessão */
  ficticio: boolean
}
