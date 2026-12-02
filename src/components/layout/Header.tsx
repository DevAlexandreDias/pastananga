import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Heart, Menu, X } from 'lucide-react'
import { Logo } from '../brand/Logo'
import { useApp } from '../../store/AppStore'
import { useIntro } from './intro'
import { Dialogo } from '../ui/Dialogo'
import { prumar } from '../../config/site'

export const navegacao = [
  { rotulo: 'Comprar', para: '/imoveis?finalidade=venda' },
  { rotulo: 'Alugar', para: '/imoveis?finalidade=aluguel' },
  { rotulo: 'Empreendimentos', para: '/imoveis?categoria=empreendimento' },
  { rotulo: 'Para investir', para: '/imoveis?perfil=investimento' },
  { rotulo: 'Sobre nós', para: '/sobre' },
  { rotulo: 'Atendimento', para: '/atendimento' },
]

function ativo(para: string, pathname: string, search: string) {
  const [p, q] = para.split('?')
  if (p !== pathname) return false
  if (!q) return true
  const alvo = new URLSearchParams(q)
  const atual = new URLSearchParams(search)
  return [...alvo.entries()].every(([k, v]) => atual.get(k) === v)
}

export function Header({ sobreHero }: { sobreHero: boolean }) {
  const { pathname, search } = useLocation()
  const { favoritos } = useApp()
  const intro = useIntro()
  const [rolou, setRolou] = useState(false)
  const [menu, setMenu] = useState(false)

  useEffect(() => {
    const aoRolar = () => setRolou(window.scrollY > 24)
    aoRolar()
    window.addEventListener('scroll', aoRolar, { passive: true })
    return () => window.removeEventListener('scroll', aoRolar)
  }, [])
  useEffect(() => setMenu(false), [pathname, search])

  const transparente = sobreHero && !rolou
  const tom = transparente ? 'claro' : 'escuro'
  const entrada = (atraso: number) =>
    intro
      ? { initial: { opacity: 0, y: -10 }, animate: { opacity: 1, y: 0 }, transition: { delay: atraso, duration: 0.8, ease: [0.22, 1, 0.36, 1] as const } }
      : {}

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-[background-color,border-color,height,backdrop-filter] duration-500 ease-[var(--ease-arq)] ${
        transparente
          ? 'border-b border-transparent bg-gradient-to-b bg-origin-border from-petroleo-900/55 to-transparent'
          : 'border-b border-linha/70 bg-branco/95 backdrop-blur-md'
      }`}
    >
      <div className={`mx-auto flex max-w-[90rem] items-center justify-between gap-6 px-5 transition-[height] duration-500 sm:px-8 ${rolou ? 'h-16' : 'h-[4.75rem]'}`}>
        <motion.div {...entrada(0.15)}>
          <Link to="/" className={`block rounded-sm ${transparente ? 'on-dark' : ''}`}>
            <Logo tom={tom} />
            <span className="sr-only">, página inicial</span>
          </Link>
        </motion.div>

        <nav aria-label="Principal" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {navegacao.map((item, n) => {
              const at = ativo(item.para, pathname, search)
              return (
                <motion.li key={item.para} {...entrada(1.0 + n * 0.06)}>
                  <Link
                    to={item.para}
                    aria-current={at ? 'page' : undefined}
                    className={`relative block rounded-sm px-3 py-2 text-[0.9375rem] transition-colors ${
                      transparente ? 'on-dark text-branco/85 hover:text-branco' : 'text-grafite hover:text-mare'
                    } after:absolute after:inset-x-3 after:bottom-1 after:h-px after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-300 hover:after:scale-x-100 ${
                      at ? 'after:scale-x-100' : ''
                    }`}
                  >
                    {item.rotulo}
                  </Link>
                </motion.li>
              )
            })}
          </ul>
        </nav>

        <motion.div className="flex items-center gap-1" {...entrada(1.4)}>
          <Link
            to="/favoritos"
            className={`relative inline-flex h-11 w-11 items-center justify-center rounded-full transition-colors ${
              transparente ? 'on-dark text-branco hover:bg-branco/10' : 'text-petroleo hover:bg-areia'
            }`}
            aria-label={`Favoritos${favoritos.length ? `, ${favoritos.length} salvos` : ''}`}
          >
            <Heart className="h-5 w-5" strokeWidth={1.6} />
            {favoritos.length > 0 && (
              <span className="absolute right-1.5 top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-champagne px-1 text-[0.625rem] font-semibold text-petroleo-900">
                {favoritos.length}
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setMenu(true)}
            className={`inline-flex h-11 items-center gap-2 rounded-full px-3 lg:hidden ${transparente ? 'on-dark text-branco' : 'text-petroleo'}`}
            aria-haspopup="dialog"
          >
            <Menu className="h-5 w-5" strokeWidth={1.6} />
            <span className="text-sm">Menu</span>
          </button>
        </motion.div>
      </div>

      <MenuMobile aberto={menu} aoFechar={() => setMenu(false)} pathname={pathname} search={search} />
    </header>
  )
}

function MenuMobile({ aberto, aoFechar, pathname, search }: { aberto: boolean; aoFechar: () => void; pathname: string; search: string }) {
  return (
    <Dialogo aberto={aberto} aoFechar={aoFechar} rotulo="Menu" className="h-[100dvh] w-screen">
      <motion.div
        initial={{ clipPath: 'inset(0 0 100% 0)' }}
        animate={{ clipPath: 'inset(0 0 0% 0)' }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="malha-escura on-dark flex h-full flex-col bg-petroleo px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-5 text-branco"
      >
        <div className="flex items-center justify-between">
          <Logo tom="claro" />
          <button type="button" onClick={aoFechar} className="inline-flex h-11 items-center gap-2 rounded-full px-3" autoFocus>
            <X className="h-5 w-5" strokeWidth={1.6} />
            <span className="text-sm">Fechar</span>
          </button>
        </div>
        <nav aria-label="Menu principal" className="mt-10 flex-1 overflow-y-auto">
          <ul className="space-y-1">
            {[{ rotulo: 'Início', para: '/' }, ...navegacao, { rotulo: 'Favoritos', para: '/favoritos' }].map((item, n) => (
              <motion.li
                key={item.para}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.12 + n * 0.045, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              >
                <Link
                  to={item.para}
                  onClick={aoFechar}
                  aria-current={ativo(item.para, pathname, search) ? 'page' : undefined}
                  className="block py-2 font-serif text-[2rem] leading-tight text-branco/90 aria-[current=page]:text-champagne"
                >
                  {item.rotulo}
                </Link>
              </motion.li>
            ))}
          </ul>
        </nav>
        <div className="mt-6 border-t border-branco/15 pt-5 text-sm text-branco/75">
          <p>{prumar.telefoneExibicao}</p>
          <p>{prumar.endereco.linha2}</p>
        </div>
      </motion.div>
    </Dialogo>
  )
}
