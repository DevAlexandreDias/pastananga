import { useRef, type PointerEvent } from 'react'
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import { cidade } from '../../data/photos'
import { Img, Credito } from '../ui/Img'
import { BotaoLink } from '../ui/Botao'
import { useIntro } from '../layout/intro'

const ease = [0.22, 1, 0.36, 1] as const
const linhas = ['Seu próximo capítulo', 'merece o lugar certo.']

export function Hero() {
  const intro = useIntro()
  const reduzir = useReducedMotion()
  const ref = useRef<HTMLElement>(null)

  // parallax pelo cursor (só mouse) e pelo scroll
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 50, damping: 18 })
  const sy = useSpring(my, { stiffness: 50, damping: 18 })
  const tx = useTransform(sx, (v) => v * -18)
  const ty = useTransform(sy, (v) => v * -12)
  const { scrollY } = useScroll()
  const alt = typeof window === 'undefined' ? 900 : window.innerHeight
  const yFoto = useTransform(scrollY, [0, alt], ['0%', '14%'])
  const opTexto = useTransform(scrollY, [alt * 0.15, alt * 0.6], [1, 0])

  const aoMover = (e: PointerEvent) => {
    if (reduzir || e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    mx.set((e.clientX - r.left) / r.width - 0.5)
    my.set((e.clientY - r.top) / r.height - 0.5)
  }

  const de = (atraso: number, dur = 0.9) =>
    intro ? { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { delay: atraso, duration: dur, ease } } : {}

  return (
    <section
      ref={ref}
      onPointerMove={aoMover}
      aria-labelledby="hero-titulo"
      className="on-dark relative isolate flex min-h-[40rem] h-[100svh] items-end overflow-hidden bg-petroleo-900 text-branco"
    >
      <motion.div className="absolute -inset-[4%] -z-10" style={{ y: reduzir ? 0 : yFoto }}>
        <motion.div
          className="h-full w-full"
          style={{ x: tx, y: ty }}
          initial={intro ? { opacity: 0, scale: 1.12 } : false}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ opacity: { duration: 1.6, ease }, scale: { duration: 2.6, ease } }}
        >
          <Img foto={cidade.hero} prioridade sizes="100vw" className="h-full w-full" />
        </motion.div>
      </motion.div>
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-petroleo-900/90 via-petroleo-900/35 to-petroleo-900/30" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-petroleo-900/60 via-transparent to-transparent" />

      <motion.div style={{ opacity: reduzir ? 1 : opTexto }} className="mx-auto w-full max-w-[90rem] px-5 pb-14 sm:px-8 sm:pb-28 lg:pb-36">
        <motion.p {...de(0.4)} className="rotulo mb-6 text-branco/80">
          PruMar Negócios Imobiliários, João Pessoa
        </motion.p>
        <h1 id="hero-titulo" className="display max-w-[15ch] text-[clamp(2.75rem,7.4vw,7rem)] text-branco">
          {linhas.map((l, n) => (
            <span key={l} className="block overflow-hidden pb-[0.08em]">
              <motion.span
                className="block"
                initial={intro ? { y: '105%' } : false}
                animate={{ y: '0%' }}
                transition={{ delay: 0.65 + n * 0.14, duration: 1.05, ease }}
              >
                {l}
              </motion.span>
            </span>
          ))}
        </h1>
        <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
          <motion.p {...de(1.15)} className="max-w-[34rem] text-lg leading-relaxed text-branco/85">
            Descubra imóveis e oportunidades em João Pessoa com uma experiência de busca pensada para você.
          </motion.p>
          <motion.div {...de(1.3)} className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <BotaoLink to="/imoveis" variante="claro" tamanho="lg">
              Explorar imóveis
            </BotaoLink>
            <BotaoLink to="/#encontre" variante="contorno-claro" tamanho="lg">
              Encontrar meu imóvel
            </BotaoLink>
          </motion.div>
          </div>
          <motion.div {...de(1.6)} className="hidden text-right text-branco/70 lg:col-span-4 lg:block">
            <p className="rotulo tabular-nums">7°07′ S, 34°52′ O</p>
            <Credito foto={cidade.hero} className="mt-1 block text-branco/55" />
          </motion.div>
        </div>
      </motion.div>

      <motion.a
        href="#busca"
        onClick={(e) => {
          e.preventDefault()
          document.getElementById('busca')?.scrollIntoView({ behavior: 'smooth' })
        }}
        {...de(1.9)}
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-xs text-branco/70 hover:text-branco md:flex"
        aria-label="Rolar para a busca de imóveis"
      >
        <span>Rolar</span>
        <span className="relative h-10 w-px overflow-hidden bg-branco/25">
          <span className="absolute inset-x-0 top-0 h-4 animate-[desce_2.2s_cubic-bezier(0.22,1,0.36,1)_infinite] bg-branco" />
        </span>
      </motion.a>
    </section>
  )
}
