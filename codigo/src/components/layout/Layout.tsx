import { Suspense, useEffect, useRef, useState } from 'react'
import { Outlet, ScrollRestoration, useLocation } from 'react-router-dom'
import { MotionConfig } from 'framer-motion'
import { Header } from './Header'
import { Footer } from './Footer'
import { Avisos, BandejaComparar, SeloPrototipo } from './Flutuantes'
import { IntroCtx, deveExibirIntro, marcarIntroVista } from './intro'
import { useApp } from '../../store/AppStore'
import { Assistente } from '../assistant/Assistente'

const comHeroFotografico = (p: string) => p === '/' || p.startsWith('/imovel/')
const semRodapePublico = (p: string) => p.startsWith('/painel')

export function Layout() {
  const { pathname } = useLocation()
  const { comparar } = useApp()
  const [intro, setIntro] = useState(() => deveExibirIntro(pathname))
  const primeira = useRef(true)

  useEffect(() => {
    if (!intro) return
    marcarIntroVista()
    const t = window.setTimeout(() => setIntro(false), 4000)
    return () => window.clearTimeout(t)
  }, [intro])

  // Ao trocar de rota: foco no título da nova página (leitores de tela e teclado)
  useEffect(() => {
    if (primeira.current) {
      primeira.current = false
      return
    }
    setIntro(false)
    const id = window.setTimeout(() => {
      const alvo = document.querySelector<HTMLElement>('main h1') ?? document.getElementById('conteudo')
      if (alvo) {
        if (!alvo.hasAttribute('tabindex')) alvo.setAttribute('tabindex', '-1')
        alvo.focus({ preventScroll: true })
      }
    }, 60)
    return () => window.clearTimeout(id)
  }, [pathname])

  useEffect(() => {
    document.documentElement.style.setProperty('--base-flutuante', comparar.length ? '4.25rem' : '0px')
  }, [comparar.length])

  return (
    <MotionConfig reducedMotion="user">
      <IntroCtx.Provider value={intro}>
        <a
          href="#conteudo"
          onClick={(e) => {
            // sem mexer no endereço (compatível com rotas por hash)
            e.preventDefault()
            document.getElementById('conteudo')?.focus()
          }}
          className="fixed left-4 top-3 z-[60] -translate-y-24 rounded bg-petroleo px-4 py-3 text-branco transition-transform focus:translate-y-0"
        >
          Pular para o conteúdo
        </a>
        <Header sobreHero={comHeroFotografico(pathname)} />
        <main id="conteudo" tabIndex={-1} className="outline-none">
          <Suspense fallback={<Carregando />}>
            <Outlet />
          </Suspense>
        </main>
        {!semRodapePublico(pathname) && <Footer />}
        <BandejaComparar />
        {!pathname.startsWith('/painel') && !pathname.startsWith('/proposta-kodex') && <SeloPrototipo />}
        {!pathname.startsWith('/painel') && !pathname.startsWith('/proposta-kodex') && <Assistente />}
        <Avisos />
        <ScrollRestoration />
      </IntroCtx.Provider>
    </MotionConfig>
  )
}

export function Carregando() {
  return (
    <div className="mx-auto max-w-[90rem] px-5 pb-24 pt-32 sm:px-8" aria-busy="true" aria-live="polite">
      <span className="sr-only">Carregando página</span>
      <div className="h-10 w-2/3 max-w-xl animate-pulse rounded bg-areia" />
      <div className="mt-4 h-4 w-1/2 max-w-md animate-pulse rounded bg-areia" />
      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {[0, 1, 2].map((n) => (
          <div key={n} className="aspect-[4/5] animate-pulse rounded-sm bg-areia" />
        ))}
      </div>
    </div>
  )
}
