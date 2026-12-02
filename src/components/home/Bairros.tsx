import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { bairros } from '../../data/neighborhoods'
import { imoveis } from '../../data/properties'
import type { BairroSlug } from '../../data/types'
import { Img, Credito } from '../ui/Img'
import { classesBotao } from '../ui/Botao'

const contagem = (b: BairroSlug) => imoveis.filter((i) => i.bairro === b).length
const rotuloCta = (b: (typeof bairros)[number]) => {
  const n = contagem(b.slug)
  return `Ver ${n} ${n === 1 ? 'imóvel' : 'imóveis'} em ${b.nome}`
}

/** "Cada endereço conta uma história": acordeão horizontal no desktop, carrossel no celular. */
export function Bairros() {
  const [ativo, setAtivo] = useState<BairroSlug>('tambau')

  return (
    <section aria-labelledby="bairros-titulo" className="py-24 lg:py-32">
      <div className="mx-auto max-w-[90rem] px-5 sm:px-8">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <h2 id="bairros-titulo" className="display text-[clamp(2.25rem,5vw,4.5rem)] text-petroleo lg:col-span-7">
            Cada endereço conta uma história.
          </h2>
          <p className="max-w-md text-lg text-grafite-600 lg:col-span-5">
            Cinco bairros, cinco ritmos de vida. Escolha um para conhecer a região e ver os imóveis do catálogo.
          </p>
        </div>

        {/* desktop: painéis que se expandem */}
        <div className="mt-14 hidden h-[min(72vh,44rem)] gap-2 lg:flex" role="list">
          {bairros.map((b) => {
            const aberto = ativo === b.slug
            return (
              <div
                key={b.slug}
                role="listitem"
                onMouseEnter={() => setAtivo(b.slug)}
                className={`relative overflow-hidden rounded-[var(--radius-foto)] bg-petroleo transition-[flex-grow] duration-700 ease-[var(--ease-arq)] ${
                  aberto ? 'grow-[5]' : 'grow'
                }`}
                style={{ flexBasis: 0 }}
              >
                <Img
                  foto={b.foto}
                  decorativa
                  sizes="60vw"
                  className={`absolute inset-0 h-full w-full transition-[transform,opacity] duration-[1200ms] ease-[var(--ease-arq)] ${
                    aberto ? 'scale-100 opacity-100' : 'scale-110 opacity-55'
                  }`}
                />
                <div className={`absolute inset-0 bg-gradient-to-t from-petroleo-900/90 via-petroleo-900/30 to-petroleo-900/10 transition-opacity duration-700 ${aberto ? 'opacity-100' : 'opacity-80'}`} />
                <button
                  type="button"
                  onClick={() => setAtivo(b.slug)}
                  onFocus={() => setAtivo(b.slug)}
                  aria-expanded={aberto}
                  aria-controls={`bairro-${b.slug}`}
                  className="on-dark absolute inset-0 z-10 flex items-end p-6 text-left text-branco"
                >
                  <span
                    className={`font-serif text-[2rem] leading-none transition-[transform,opacity] duration-500 ${
                      aberto ? 'pointer-events-none opacity-0' : '[writing-mode:vertical-rl] rotate-180 opacity-100'
                    }`}
                  >
                    {b.nome}
                  </span>
                  <span className="sr-only">{aberto ? '(aberto)' : ', mostrar detalhes'}</span>
                </button>
                <AnimatePresence>
                  {aberto && (
                    <motion.div
                      id={`bairro-${b.slug}`}
                      initial={{ opacity: 0, y: 24 }}
                      animate={{ opacity: 1, y: 0, transition: { delay: 0.25, duration: 0.6, ease: [0.22, 1, 0.36, 1] } }}
                      exit={{ opacity: 0, transition: { duration: 0.15 } }}
                      className="on-dark absolute inset-x-0 bottom-0 z-20 grid gap-6 p-8 text-branco xl:grid-cols-[1fr_auto] xl:items-end"
                    >
                      <div className="max-w-xl">
                        <h3 className="display text-[clamp(3rem,5vw,5.25rem)]">{b.nome}</h3>
                        <p className="mt-3 text-[1.0625rem] leading-relaxed text-branco/85">{b.descricao}</p>
                        <ul className="mt-4 flex flex-wrap gap-2">
                          {b.destaques.map((d) => (
                            <li key={d} className="rounded-full border border-branco/30 px-3 py-1 text-sm text-branco/85">
                              {d}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="flex flex-col items-start gap-3 xl:items-end">
                        <Link to={`/imoveis?bairro=${b.slug}`} className={classesBotao('claro', 'md')}>
                          {rotuloCta(b)}
                        </Link>
                        <Credito foto={b.foto} className="text-branco/55" />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </div>

        {/* celular e tablet: carrossel com rolagem nativa */}
        <ul className="sem-barra -mx-5 mt-10 flex snap-x snap-mandatory scroll-px-5 gap-4 relative overflow-x-auto px-5 pb-4 sm:-mx-8 sm:scroll-px-8 sm:px-8 lg:hidden">
          {bairros.map((b) => (
            <li key={b.slug} className="w-[82vw] max-w-sm shrink-0 snap-start">
              <article className="relative overflow-hidden rounded-[var(--radius-foto)]">
                <div className="relative aspect-[4/5]">
                  <Img foto={b.foto} decorativa sizes="82vw" className="absolute inset-0 h-full w-full" />
                  <div className="absolute inset-0 bg-gradient-to-t from-petroleo-900/90 via-petroleo-900/25 to-transparent" />
                  <div className="on-dark absolute inset-x-0 bottom-0 p-5 text-branco">
                    <h3 className="font-serif text-[2.25rem] leading-none">{b.nome}</h3>
                    <p className="mt-2 text-[0.9375rem] text-branco/85">{b.resumo}</p>
                  </div>
                </div>
              </article>
              <p className="mt-3 text-[0.9375rem] text-grafite-600">{b.descricao}</p>
              <Link to={`/imoveis?bairro=${b.slug}`} className="mt-3 inline-flex min-h-11 items-center text-mare underline underline-offset-4">
                {rotuloCta(b)}
              </Link>
              <Credito foto={b.foto} className="mt-1 block text-grafite-600" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
