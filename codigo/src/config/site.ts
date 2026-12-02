/** Dados institucionais informados no briefing (fonte: PruMar). */
export const prumar = {
  nome: 'PruMar Negócios Imobiliários',
  creci: 'CRECI-PB 1446-J',
  endereco: {
    linha1: 'Shopping Pirâmide, Av. Antônio Lira, 300, sala 413',
    linha2: 'Tambaú, João Pessoa, PB',
  },
  telefoneExibicao: '(83) 99909-5422',
  /** número no formato internacional, só dígitos, para links wa.me */
  whatsapp: '5583999095422',
  email: 'comercial@prumarimoveis.com.br',
  siteAtual: 'https://www.prumarimoveis.com.br/',
} as const

/**
 * Contato comercial da KODEX, configurável por variável de ambiente
 * (VITE_KODEX_CONTACT_URL). Padrão: site da KODEX no GitHub Pages.
 * Só aceita http(s), wa.me ou mailto.
 */
const contato = (import.meta.env.VITE_KODEX_CONTACT_URL as string | undefined) || 'https://devalexandredias.github.io/kodex-/'
export const kodex = {
  nome: 'KODEX',
  contatoUrl: /^(https:\/\/|mailto:)/.test(contato) ? contato : '',
}
