import type { ReactNode } from 'react'
import type { Cena } from '../../data/types'

/**
 * Ilustrações genéricas de arquitetura, desenhadas em SVG nas cores da marca.
 * Usadas na prévia em arquivo único (funcionam sem internet) e como
 * substitutas das fotos até a PruMar enviar as imagens oficiais.
 */

const C = {
  pet: '#18343D',
  pet9: '#11262D',
  mare: '#055C6C',
  mare1: '#D7E7E8',
  bra: '#F8F7F3',
  areia: '#E8E1D5',
  areia5: '#F1ECE3',
  champ: '#BAA98A',
  champ2: '#D9CDB6',
  graf: '#242827',
  mad: '#A88B6A',
  verde: '#6E8B74',
  verde2: '#55705C',
}

const ceus = [
  ['#E9DCC8', '#F6F1E8'],
  ['#CBDDDF', '#EEF2EF'],
  ['#35545C', '#D9BC97'],
] as const

function semente(id: string) {
  let h = 2166136261
  for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0) % 1000) / 1000
}

function Palmeira({ x, y, s = 1, cor = C.verde2 }: { x: number; y: number; s?: number; cor?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 0 C 6 -60 10 -130 4 -200" stroke={C.mad} strokeWidth="9" fill="none" strokeLinecap="round" />
      {[-70, -30, 10, 50, 95, 140].map((a) => (
        <path key={a} d="M4 -200 q 45 -25 95 10 q -50 -10 -95 -10z" fill={cor} transform={`rotate(${a} 4 -200)`} />
      ))}
    </g>
  )
}

function Janela({ x, y, w, h, ceu, mar = true }: { x: number; y: number; w: number; h: number; ceu: readonly [string, string]; mar?: boolean }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={ceu[1]} />
      <rect x={x} y={y} width={w} height={h * 0.55} fill={ceu[0]} opacity="0.55" />
      {mar && <rect x={x} y={y + h * 0.62} width={w} height={h * 0.38} fill={C.mare} opacity="0.55" />}
      {mar && <rect x={x} y={y + h * 0.62} width={w} height={3} fill={C.bra} opacity="0.6" />}
      <rect x={x} y={y} width={w} height={h} fill="none" stroke={C.graf} strokeOpacity="0.55" strokeWidth="10" />
      <line x1={x + w / 2} x2={x + w / 2} y1={y} y2={y + h} stroke={C.graf} strokeOpacity="0.45" strokeWidth="6" />
    </g>
  )
}

function Planta({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-40 0 h80 l-10 90 h-60z" fill={C.champ} />
      {[-50, -20, 10, 40].map((a, k) => (
        <ellipse key={a} cx={a * 0.8} cy={-60 - (k % 2) * 40} rx="26" ry="70" fill={k % 2 ? C.verde : C.verde2} transform={`rotate(${a / 2} ${a * 0.8} ${-60 - (k % 2) * 40})`} />
      ))}
    </g>
  )
}

const cenas: Record<Cena, (r: () => number, ceu: readonly [string, string]) => ReactNode> = {
  orla: (r) => {
    const n = 9
    return (
      <>
        <circle cx={1180 + r() * 200} cy={230} r="70" fill={C.bra} opacity="0.85" />
        <rect y="560" width="1600" height="160" fill={C.mare} />
        {[0, 1, 2, 3].map((k) => (
          <rect key={k} x={k * 110} y={590 + k * 32} width={1600 - k * 220} height="3" fill={C.bra} opacity={0.5 - k * 0.1} />
        ))}
        <path d="M0 720 Q 800 690 1600 735 V1000 H0z" fill={C.champ2} />
        <rect y="770" width="1600" height="230" fill={C.areia} />
        {Array.from({ length: n }, (_, i) => {
          const h = 120 + i * 32 + r() * 20
          const x = 180 + i * 150
          return (
            <g key={i}>
              <rect x={x} y={770 - h} width="120" height={h} fill={i % 2 ? C.bra : C.areia5} />
              {Array.from({ length: Math.floor(h / 34) }, (_, a) => (
                <rect key={a} x={x + 10} y={770 - h + 14 + a * 34} width="100" height="10" fill={C.pet} opacity="0.25" />
              ))}
            </g>
          )
        })}
        <Palmeira x={110} y={800} s={1.2} />
        <Palmeira x={1500} y={820} s={1} />
      </>
    )
  },
  cidade: (r, ceu) => (
    <>
      <rect y="760" width="1600" height="240" fill={C.mare} opacity="0.7" />
      {Array.from({ length: 14 }, (_, i) => {
        const h = 220 + r() * 380
        const w = 70 + r() * 60
        const x = i * 118 - 20
        return (
          <g key={i}>
            <rect x={x} y={760 - h} width={w} height={h} fill={i % 3 === 0 ? C.pet : i % 3 === 1 ? '#2E4C55' : C.champ} opacity={i % 3 === 2 ? 0.8 : 0.92} />
            {Array.from({ length: Math.floor(h / 30) }, (_, a) =>
              Array.from({ length: Math.floor(w / 22) }, (_, b) =>
                r() > 0.55 ? <rect key={`${a}-${b}`} x={x + 8 + b * 22} y={760 - h + 12 + a * 30} width="10" height="12" fill={ceu[0] === '#35545C' ? '#F1D9A8' : C.bra} opacity="0.7" /> : null,
              ),
            )}
          </g>
        )
      })}
      <rect y="756" width="1600" height="6" fill={C.bra} opacity="0.35" />
    </>
  ),
  torre: (r) => {
    const x = 420 + r() * 320
    const w = 420 + r() * 220
    const vidro = [C.mare, C.champ, C.pet][Math.floor(r() * 3)]
    const passo = 46 + Math.floor(r() * 14)
    const fachada = r() > 0.5 ? C.bra : C.areia5
    return (
      <>
        <rect x={x + w} y={140} width="120" height="900" fill={C.areia} />
        <rect x={x} y={60} width={w} height="1000" fill={fachada} />
        {Array.from({ length: Math.ceil(940 / passo) }, (_, a) => (
          <g key={a}>
            <rect x={x - 20} y={90 + a * passo} width={w + 40} height="10" fill={C.areia5} stroke={C.champ} strokeOpacity="0.5" />
            <rect x={x + 20} y={102 + a * passo} width={w - 40} height={passo - 18} fill={vidro} opacity="0.24" />
            {r() > 0.5 && <rect x={x + 20 + r() * (w - 140)} y={102 + a * passo} width="100" height={passo - 18} fill={vidro} opacity="0.2" />}
          </g>
        ))}
        <Palmeira x={x - 80} y={1010} s={1.4} />
        <Palmeira x={x + w + 200} y={1020} s={1.1} cor={C.verde} />
      </>
    )
  },
  casa: () => (
    <>
      <rect y="760" width="1600" height="240" fill={C.verde} opacity="0.55" />
      <rect x="380" y="430" width="860" height="330" fill={C.bra} />
      <rect x="300" y="250" width="620" height="180" fill={C.areia5} />
      <rect x="280" y="232" width="680" height="22" fill={C.pet} />
      <rect x="360" y="412" width="900" height="22" fill={C.pet} />
      <Janela x={440} y={480} w={360} h={250} ceu={ceus[1]} mar={false} />
      <rect x="860" y="480" width="320" height="280" fill={C.mad} />
      {Array.from({ length: 9 }, (_, k) => <rect key={k} x={870 + k * 34} y="480" width="6" height="280" fill={C.pet} opacity="0.35" />)}
      <Janela x={350} y={280} w={520} h={130} ceu={ceus[1]} mar={false} />
      {Array.from({ length: 10 }, (_, k) => <rect key={k} x={960 + k * 30} y="250" width="8" height="180" fill={C.mad} opacity="0.7" />)}
      <rect x="140" y="770" width="1320" height="16" fill={C.champ2} />
      <Palmeira x={1360} y={780} s={1.5} />
      <Palmeira x={200} y={770} s={1.1} cor={C.verde} />
    </>
  ),
  sala: (r, ceu) => (
    <>
      <rect width="1600" height="1000" fill={C.areia5} />
      <Janela x={180} y={120} w={760} h={520} ceu={ceu} />
      <rect y="760" width="1600" height="240" fill={C.mad} opacity="0.55" />
      <ellipse cx="760" cy="860" rx="520" ry="60" fill={C.champ2} />
      <rect x="380" y="610" width="760" height="120" rx="26" fill={C.bra} stroke={C.champ} strokeOpacity="0.6" strokeWidth="4" />
      <rect x="360" y="690" width="800" height="110" rx="20" fill={C.areia} />
      <rect x="430" y="640" width="150" height="70" rx="14" fill={C.mare} opacity={0.5 + r() * 0.3} />
      <rect x="900" y="645" width="150" height="65" rx="14" fill={C.champ} />
      <rect x="640" y="820" width="260" height="40" rx="6" fill={C.pet} />
      <path d="M1300 300 v360" stroke={C.graf} strokeWidth="6" />
      <path d="M1240 300 h120 l-30 -70 h-60z" fill={C.champ} />
      <Planta x={1380} y={680} s={1.2} />
    </>
  ),
  cozinha: (r, ceu) => (
    <>
      <rect width="1600" height="1000" fill={C.bra} />
      <Janela x={980} y={150} w={460} h={360} ceu={ceu} mar={r() > 0.4} />
      <rect x="120" y="150" width="760" height="300" fill={C.mad} opacity="0.75" />
      {[0, 1, 2, 3].map((k) => <line key={k} x1={120 + k * 190} x2={120 + k * 190} y1="150" y2="450" stroke={C.pet} strokeOpacity="0.3" strokeWidth="4" />)}
      <rect x="120" y="560" width="1360" height="300" fill={C.areia} />
      <rect x="120" y="540" width="1360" height="30" fill={C.graf} opacity="0.8" />
      <rect x="360" y="690" width="860" height="40" fill={C.graf} />
      <rect x="380" y="730" width="820" height="200" fill={C.pet} />
      {[480, 800, 1120].map((x) => (
        <g key={x}>
          <line x1={x} x2={x} y1="0" y2="520" stroke={C.graf} strokeWidth="3" />
          <path d={`M${x - 45} 560 q 45 -70 90 0z`} fill={C.champ} />
        </g>
      ))}
      <rect y="930" width="1600" height="70" fill={C.mad} opacity="0.5" />
    </>
  ),
  quarto: (r, ceu) => (
    <>
      <rect width="1600" height="1000" fill={C.areia5} />
      <Janela x={1060} y={120} w={420} h={560} ceu={ceu} mar={r() > 0.3} />
      <rect x="240" y="340" width="720" height="260" fill={C.mad} opacity="0.7" />
      <rect x="200" y="590" width="800" height="200" rx="16" fill={C.bra} />
      <rect x="200" y="660" width="800" height="130" rx="10" fill={C.mare1} />
      <rect x="260" y="540" width="200" height="90" rx="30" fill={C.bra} stroke={C.champ} strokeOpacity="0.6" strokeWidth="4" />
      <rect x="500" y="540" width="200" height="90" rx="30" fill={C.bra} stroke={C.champ} strokeOpacity="0.6" strokeWidth="4" />
      <rect x="40" y="620" width="130" height="170" fill={C.champ} />
      <path d="M70 620 h70 l-10 -80 h-50z" fill={C.bra} />
      <rect y="790" width="1600" height="210" fill={C.mad} opacity="0.45" />
    </>
  ),
  banheiro: () => (
    <>
      <rect width="1600" height="1000" fill={C.areia5} />
      {Array.from({ length: 12 }, (_, k) => <line key={k} x1="0" x2="1600" y1={k * 84} y2={k * 84} stroke={C.champ} strokeOpacity="0.25" strokeWidth="2" />)}
      <rect x="200" y="200" width="760" height="300" rx="10" fill={C.mare1} stroke={C.champ} strokeWidth="6" />
      <rect x="160" y="560" width="840" height="60" fill={C.bra} />
      <rect x="180" y="620" width="800" height="220" fill={C.mad} opacity="0.75" />
      <ellipse cx="380" cy="575" rx="110" ry="22" fill={C.areia} />
      <ellipse cx="780" cy="575" rx="110" ry="22" fill={C.areia} />
      <rect x="1100" y="120" width="380" height="760" fill={C.mare1} opacity="0.5" stroke={C.graf} strokeOpacity="0.4" strokeWidth="6" />
      <circle cx="1290" cy="220" r="50" fill={C.graf} opacity="0.5" />
      <Planta x={1040} y={800} s={0.7} />
      <rect y="880" width="1600" height="120" fill={C.champ2} />
    </>
  ),
  escritorio: (r, ceu) => (
    <>
      <rect width="1600" height="1000" fill={C.bra} />
      <Janela x={140} y={130} w={620} h={460} ceu={ceu} mar={false} />
      <rect x="900" y="120" width="560" height="560" fill={C.areia} />
      {[0, 1, 2].map((k) => (
        <g key={k}>
          <rect x="900" y={290 + k * 170} width="560" height="12" fill={C.mad} />
          {Array.from({ length: 9 }, (_, b) => <rect key={b} x={930 + b * 52} y={290 + k * 170 - 60 - r() * 50} width="36" height={60 + r() * 50} fill={b % 3 ? C.pet : C.champ} opacity="0.8" />)}
        </g>
      ))}
      <rect x="260" y="640" width="900" height="26" fill={C.graf} />
      <rect x="300" y="666" width="16" height="230" fill={C.graf} />
      <rect x="1100" y="666" width="16" height="230" fill={C.graf} />
      <rect x="560" y="470" width="300" height="170" rx="6" fill={C.pet} />
      <rect x="620" y="700" width="200" height="160" rx="24" fill={C.mare} opacity="0.7" />
      <rect y="900" width="1600" height="100" fill={C.champ2} />
    </>
  ),
  piscina: (r) => (
    <>
      <rect x="0" y="120" width="1600" height="420" fill={C.bra} />
      {Array.from({ length: 6 }, (_, a) => <rect key={a} x="0" y={150 + a * 64} width="1600" height="28" fill={C.mare} opacity="0.18" />)}
      <rect y="520" width="1600" height="480" fill={C.areia} />
      <path d="M120 640 H1480 L1560 960 H40z" fill={C.mare} opacity="0.75" />
      {Array.from({ length: 6 }, (_, k) => <path key={k} d={`M${200 + k * 210} ${700 + (k % 2) * 90} q 40 -14 80 0`} stroke={C.bra} strokeOpacity="0.6" strokeWidth="5" fill="none" />)}
      {[200, 520, 1080, 1400].map((x) => (
        <g key={x}>
          <path d={`M${x - 70} 600 h140 l20 -60 h-30`} fill="none" stroke={C.bra} strokeWidth="14" />
          <rect x={x - 80} y="596" width="160" height="12" fill={C.champ} />
        </g>
      ))}
      <Palmeira x={60 + r() * 40} y={560} s={1.3} />
    </>
  ),
  varanda: (r, ceu) => (
    <>
      <rect y="0" width="1600" height="560" fill={ceu[1]} />
      <rect y="420" width="1600" height="200" fill={C.mare} opacity="0.75" />
      <rect y="420" width="1600" height="4" fill={C.bra} opacity="0.7" />
      <circle cx={300 + r() * 400} cy="200" r="60" fill={C.bra} opacity="0.85" />
      <rect y="600" width="1600" height="400" fill={C.mad} opacity="0.55" />
      {Array.from({ length: 23 }, (_, k) => <rect key={k} x={k * 72} y="520" width="6" height="300" fill={C.graf} opacity="0.5" />)}
      <rect y="510" width="1600" height="14" fill={C.graf} opacity="0.75" />
      <rect x="300" y="760" width="260" height="120" rx="20" fill={C.bra} />
      <rect x="300" y="700" width="260" height="80" rx="20" fill={C.areia} />
      <circle cx="800" cy="840" r="70" fill={C.champ} />
      <rect x="1000" y="760" width="260" height="120" rx="20" fill={C.bra} />
      <Planta x={1420} y={780} s={1.1} />
    </>
  ),
  loja: (_r, ceu) => (
    <>
      <rect width="1600" height="760" fill={ceu[1]} />
      <rect x="200" y="140" width="1200" height="640" fill={C.bra} />
      <rect x="200" y="140" width="1200" height="80" fill={C.pet} />
      {[0, 1, 2].map((k) => <Janela key={k} x={260 + k * 380} y={280} w={320} h={420} ceu={ceus[1]} mar={false} />)}
      <rect x="200" y="700" width="1200" height="30" fill={C.champ} />
      <rect y="780" width="1600" height="220" fill={C.areia} />
      <Palmeira x={120} y={800} s={1.2} />
    </>
  ),
}

interface Props {
  cena: Cena
  id: string
  rotulo?: string
  className?: string
  conter?: boolean
}

export function Ilustracao({ cena, id, rotulo, className = '', conter }: Props) {
  const r = semente(id)
  const ceu = ceus[Math.floor(r() * ceus.length)]
  const gid = `ceu-${id.replace(/\W/g, '')}`
  return (
    <svg
      viewBox="0 0 1600 1000"
      preserveAspectRatio={conter ? 'xMidYMid meet' : 'xMidYMid slice'}
      className={`block ${className}`}
      role={rotulo ? 'img' : undefined}
      aria-label={rotulo}
      aria-hidden={rotulo ? undefined : true}
    >
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={ceu[0]} />
          <stop offset="1" stopColor={ceu[1]} />
        </linearGradient>
      </defs>
      <rect width="1600" height="1000" fill={`url(#${gid})`} />
      {cenas[cena](r, ceu)}
    </svg>
  )
}

export const imagensGenericas = import.meta.env.VITE_IMAGENS === 'genericas'
