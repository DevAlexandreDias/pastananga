import { useRef } from 'react'
import { motion, useMotionValue, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { cidade } from '../../data/photos'
import { urlFoto } from '../../lib/img'
import { imagensGenericas } from '../ui/Ilustracao'
import { BotaoLink } from '../ui/Botao'

/**
 * "Arquitetura de novas possibilidades": corte esquemático da orla de João Pessoa.
 * O desenho técnico (gabarito escalonado na faixa de 500 m) se constrói com o
 * scroll e se transforma em fotografia real. SVG + Framer Motion, sem WebGL.
 */

const CHAO = 300
const PX_M = 6 // px por metro (vertical), esquema fora de escala
const N = 8
const predios = Array.from({ length: N }, (_, i) => {
  const m = 12.9 + ((35 - 12.9) * i) / (N - 1)
  const h = m * PX_M
  return { i, x: 172 + i * 55, w: 40, h, y: CHAO - h, andares: Math.floor(m / 3) }
})

const passos = [
  {
    titulo: 'A cidade desenhada pelo mar',
    texto:
      'Na faixa de 500 metros a partir da orla, a altura dos edifícios de João Pessoa cresce em degraus: cerca de 12,90 m junto à praia, até 35 m no fim da faixa.',
  },
  {
    titulo: 'Um horizonte protegido',
    texto:
      'É a chamada Lei do Gabarito, prevista na Constituição da Paraíba (art. 229). Ela preserva luz, ventilação e paisagem na orla, e segue em debate na cidade em 2026.',
  },
  {
    titulo: 'Do desenho ao seu endereço',
    texto:
      'Entender a cidade ajuda a escolher melhor: vista, distância da praia, altura do andar, rotina do bairro. É esse olhar que a PruMar leva para cada atendimento.',
  },
]

export function Arquitetura() {
  const reduzir = useReducedMotion()
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })

  if (reduzir) return <Estatica />

  return (
    <section ref={ref} data-sem-flutuantes aria-labelledby="arq-titulo" className="on-dark relative h-[280vh] bg-petroleo text-branco lg:h-[320vh]">
      <div className="malha-escura sticky top-0 flex h-[100svh] flex-col overflow-hidden">
        <div className="mx-auto flex w-full max-w-[90rem] flex-1 flex-col justify-center gap-6 px-5 pb-24 pt-20 sm:px-8 lg:grid lg:grid-cols-12 lg:items-center lg:gap-10 lg:pb-8">
          <div className="lg:col-span-5 xl:col-span-4">
            <h2 id="arq-titulo" className="display text-[clamp(2rem,4.4vw,4rem)]">
              Arquitetura de novas possibilidades.
            </h2>
            <div className="relative mt-6 hidden min-h-[13rem] lg:block">
              {passos.map((p, n) => (
                <Passo key={p.titulo} n={n} p={scrollYProgress} {...p} />
              ))}
            </div>
          </div>
          <div className="relative min-h-0 lg:col-span-7 xl:col-span-8">
            <Desenho p={scrollYProgress} />
          </div>
          <div className="relative min-h-[13.5rem] lg:hidden">
            {passos.map((p, n) => (
              <Passo key={p.titulo} n={n} p={scrollYProgress} {...p} />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function Passo({ n, p, titulo, texto }: { n: number; p: MotionValue<number>; titulo: string; texto: string }) {
  const ini = n / 3
  const fim = (n + 1) / 3
  const opacity = useTransform(p, n === 0 ? [0, fim - 0.05, fim] : n === 2 ? [ini, ini + 0.05, 1] : [ini, ini + 0.05, fim - 0.05, fim], n === 0 ? [1, 1, 0] : n === 2 ? [0, 1, 1] : [0, 1, 1, 0])
  const y = useTransform(p, [ini, ini + 0.06], [16, 0])
  return (
    <motion.div style={{ opacity, y: n === 0 ? 0 : y }} className="absolute inset-0">
      <h3 className="font-serif text-2xl text-champagne">{titulo}</h3>
      <p className="mt-3 max-w-md text-[1.0625rem] leading-relaxed text-branco/85">{texto}</p>
      {n === 2 && (
        <BotaoLink to="/imoveis?carac=perto-praia" variante="contorno-claro" className="mt-5">
          Ver imóveis perto da praia
        </BotaoLink>
      )}
    </motion.div>
  )
}

function Desenho({ p, estatico }: { p?: MotionValue<number>; estatico?: boolean }) {
  // sem scroll (versão estática), todos os valores ficam no estado final
  const um = useMotionValue(1)
  const fonte = p ?? um
  const faixa = (a: number, b: number, de = 0, ate = 1) => useTransform(fonte, p ? [a, b] : [0, 1], p ? [de, ate] : [ate, ate])
  const mar = faixa(0.02, 0.14)
  const cotas = faixa(0.28, 0.4)
  const andares = faixa(0.36, 0.5)
  const foto = faixa(0.6, 0.8)
  const contorno = faixa(0.62, 0.85, 0.9, 0.35)
  const tracos = predios.map((pr) => faixa(0.06 + pr.i * 0.028, 0.18 + pr.i * 0.03))

  return (
    <figure className="flex h-full flex-col justify-center">
      <svg viewBox="0 0 640 372" className="h-auto max-h-[52svh] w-full lg:max-h-[70svh]" role="img" aria-labelledby="arq-svg-t arq-svg-d">
        <title id="arq-svg-t">Corte esquemático da orla de João Pessoa</title>
        <desc id="arq-svg-d">
          Da esquerda para a direita: o mar, a praia e oito edifícios cuja altura cresce em degraus, de 12,90 metros junto à orla até 35 metros ao fim da
          faixa de 500 metros. Ao final, o desenho é preenchido por uma fotografia aérea da cidade.
        </desc>
        <defs>
          <clipPath id="arq-predios">
            {predios.map((pr) => (
              <rect key={pr.i} x={pr.x} y={pr.y} width={pr.w} height={pr.h} />
            ))}
          </clipPath>
        </defs>

        {/* mar */}
        {[0, 1, 2].map((k) => (
          <motion.path
            key={k}
            d={`M0 ${CHAO - 2 + k * 9} q 7.5 -5 15 0 t 15 0 t 15 0 t 15 0 t 15 0 t 15 0`}
            fill="none"
            stroke="#BAA98A"
            strokeWidth="1"
            style={{ pathLength: mar, opacity: 1 - k * 0.3 }}
          />
        ))}
        <motion.line x1="0" x2="640" y1={CHAO} y2={CHAO} stroke="#F8F7F3" strokeOpacity="0.55" strokeWidth="1" style={{ pathLength: mar }} />
        <motion.g style={{ opacity: cotas }} fontFamily="Archivo Variable, sans-serif" fontSize="10" fill="#F8F7F3" fillOpacity="0.75" className="[font-size:14px] lg:[font-size:10px]">
          <text x="8" y={CHAO + 30}>mar</text>
          <text x="104" y={CHAO + 30}>praia</text>
          <line x1="96" x2="96" y1={CHAO - 40} y2={CHAO + 8} stroke="#BAA98A" strokeDasharray="2 3" />
          <text x="100" y={CHAO - 44}>preamar</text>
          {/* cota horizontal 500 m */}
          <line x1="96" x2="612" y1={CHAO + 46} y2={CHAO + 46} stroke="#F8F7F3" strokeOpacity="0.5" />
          <line x1="96" x2="96" y1={CHAO + 40} y2={CHAO + 52} stroke="#F8F7F3" strokeOpacity="0.5" />
          <line x1="612" x2="612" y1={CHAO + 40} y2={CHAO + 52} stroke="#F8F7F3" strokeOpacity="0.5" />
          <text x="354" y={CHAO + 62} textAnchor="middle">
            faixa de 500 m
          </text>
          {/* cotas verticais */}
          <line x1={predios[0].x - 10} x2={predios[0].x - 10} y1={predios[0].y} y2={CHAO} stroke="#BAA98A" />
          <text x={predios[0].x - 14} y={predios[0].y - 6} textAnchor="end" fill="#BAA98A" fillOpacity="1">
            12,90 m
          </text>
          <line x1={predios[N - 1].x + 50} x2={predios[N - 1].x + 50} y1={predios[N - 1].y} y2={CHAO} stroke="#BAA98A" />
          <text x={predios[N - 1].x + 54} y={predios[N - 1].y + 4} fill="#BAA98A" fillOpacity="1" transform={`rotate(90 ${predios[N - 1].x + 54} ${predios[N - 1].y + 4})`}>
            35 m
          </text>
          {/* envelope do gabarito */}
          <line
            x1={predios[0].x - 20}
            y1={predios[0].y - 10}
            x2={predios[N - 1].x + 44}
            y2={predios[N - 1].y - 12}
            stroke="#BAA98A"
            strokeDasharray="5 4"
          />
          <text x={predios[2].x} y={predios[3].y - 28} fill="#BAA98A" fillOpacity="1">
            gabarito escalonado
          </text>
        </motion.g>

        {/* fotografia revelada dentro das silhuetas */}
        {imagensGenericas ? (
          <motion.g clipPath="url(#arq-predios)" style={{ opacity: foto }}>
            <rect x="160" y={predios[N - 1].y - 4} width="460" height={CHAO - predios[N - 1].y + 4} fill="#E8E1D5" />
            {Array.from({ length: 40 }, (_, a) => (
              <rect key={a} x="160" y={CHAO - 10 - a * 9} width="460" height="4" fill="#055C6C" opacity="0.35" />
            ))}
          </motion.g>
        ) : (
          <motion.image
          href={urlFoto(cidade.manaira.id, 1080)}
          x="160"
          y={predios[N - 1].y - 4}
          width="460"
          height={CHAO - predios[N - 1].y + 4}
          preserveAspectRatio="xMidYMid slice"
          clipPath="url(#arq-predios)"
          style={{ opacity: foto }}
        />
        )}

        {predios.map((pr, k) => (
          <g key={pr.i}>
            <motion.rect
              x={pr.x}
              y={pr.y}
              width={pr.w}
              height={pr.h}
              fill="none"
              stroke="#F8F7F3"
              strokeWidth="1.1"
              style={{ pathLength: tracos[k], strokeOpacity: contorno }}
            />
            <motion.g style={{ opacity: estatico ? 0.35 : andares }} stroke="#F8F7F3" strokeOpacity="0.35" strokeWidth="0.6">
              {Array.from({ length: pr.andares - 1 }, (_, a) => (
                <line key={a} x1={pr.x} x2={pr.x + pr.w} y1={CHAO - (a + 1) * 3 * PX_M} y2={CHAO - (a + 1) * 3 * PX_M} />
              ))}
            </motion.g>
          </g>
        ))}
      </svg>
      <figcaption className="mt-3 text-xs text-branco/55">
        Esquema ilustrativo, fora de escala. As regras de altura variam por trecho: cada empreendimento deve ser conferido na legislação vigente.{imagensGenericas ? '' : ` Foto: ${cidade.manaira.autor}, Unsplash.`}
      </figcaption>
    </figure>
  )
}

/** Versão sem movimento (prefers-reduced-motion): desenho completo e textos em sequência. */
function Estatica() {
  return (
    <section aria-labelledby="arq-titulo" className="malha-escura on-dark bg-petroleo py-24 text-branco">
      <div className="mx-auto grid max-w-[90rem] gap-10 px-5 sm:px-8 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 id="arq-titulo" className="display text-[clamp(2rem,4.4vw,4rem)]">
            Arquitetura de novas possibilidades.
          </h2>
          {passos.map((p) => (
            <div key={p.titulo} className="mt-8">
              <h3 className="font-serif text-2xl text-champagne">{p.titulo}</h3>
              <p className="mt-2 text-branco/85">{p.texto}</p>
            </div>
          ))}
          <BotaoLink to="/imoveis?carac=perto-praia" variante="contorno-claro" className="mt-8">
            Ver imóveis perto da praia
          </BotaoLink>
        </div>
        <div className="lg:col-span-8">
          <Desenho estatico />
        </div>
      </div>
    </section>
  )
}
