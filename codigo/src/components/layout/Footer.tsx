import { Link } from 'react-router-dom'
import { Logo } from '../brand/Logo'
import { prumar } from '../../config/site'
import { navegacao } from './Header'
import { linkWhatsApp, mensagemAtendimento } from '../../lib/whatsapp'

export function Footer() {
  return (
    <footer className="malha-escura on-dark bg-petroleo text-branco/80">
      <div className="mx-auto grid max-w-[90rem] gap-12 px-5 py-16 sm:px-8 md:grid-cols-12">
        <div className="md:col-span-4">
          <Logo tom="claro" />
          <p className="mt-6 max-w-xs font-serif text-2xl leading-snug text-branco">Um novo olhar para viver João Pessoa.</p>
        </div>
        <nav aria-label="Rodapé" className="md:col-span-3">
          <h2 className="rotulo text-champagne">Navegar</h2>
          <ul className="mt-3 text-[0.9375rem]">
            {navegacao.map((n) => (
              <li key={n.para}>
                <Link to={n.para} className="inline-flex min-h-10 items-center hover:text-branco">
                  {n.rotulo}
                </Link>
              </li>
            ))}
            <li>
              <Link to="/favoritos" className="inline-flex min-h-10 items-center hover:text-branco">
                Favoritos
              </Link>
            </li>
          </ul>
        </nav>
        <address className="not-italic md:col-span-5">
          <h2 className="rotulo text-champagne">Atendimento</h2>
          <ul className="mt-3 text-[0.9375rem]">
            <li>
              <a className="inline-flex min-h-10 items-center hover:text-branco" href={linkWhatsApp(mensagemAtendimento())} target="_blank" rel="noopener noreferrer">
                WhatsApp {prumar.telefoneExibicao}
              </a>
            </li>
            <li>
              <a className="inline-flex min-h-10 items-center hover:text-branco" href={`mailto:${prumar.email}`}>
                {prumar.email}
              </a>
            </li>
            <li className="py-2">
              {prumar.endereco.linha1}
              <br />
              {prumar.endereco.linha2}
            </li>
            <li className="py-2">{prumar.creci}</li>
          </ul>
        </address>
      </div>
      <div className="border-t border-branco/10">
        <div className="mx-auto flex max-w-[90rem] flex-col gap-2 px-5 pb-24 pt-6 text-xs text-branco/60 sm:px-8 md:flex-row md:justify-between lg:pb-24">
          <p>Protótipo de demonstração desenvolvido pela KODEX. Imóveis, valores e painel usam dados ilustrativos.</p>
          <p>Identidade visual: proposta KODEX. Fotografias: Unsplash, com créditos nas imagens.</p>
        </div>
      </div>
    </footer>
  )
}
