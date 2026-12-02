import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import type { Foto } from '../../data/types'
import { Dialogo } from '../ui/Dialogo'
import { Img, Credito } from '../ui/Img'
import { srcSetFoto, urlFoto } from '../../lib/img'
import { Ilustracao, imagensGenericas } from '../ui/Ilustracao'

/** Galeria em tela cheia: setas, teclado (← →), toque (deslizar) e miniaturas. */
export function Galeria({ fotos, aberto, inicio, aoFechar, titulo }: { fotos: Foto[]; aberto: boolean; inicio: number; aoFechar: () => void; titulo: string }) {
  const [i, setI] = useState(inicio)
  const [dir, setDir] = useState(1)
  const toque = useRef<number | null>(null)
  useEffect(() => {
    if (aberto) setI(inicio)
  }, [aberto, inicio])

  const ir = useCallback(
    (d: number) => {
      setDir(d)
      setI((x) => (x + d + fotos.length) % fotos.length)
    },
    [fotos.length],
  )

  useEffect(() => {
    if (!aberto) return
    const k = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') ir(1)
      if (e.key === 'ArrowLeft') ir(-1)
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [aberto, ir])

  const f = fotos[i]
  return (
    <Dialogo aberto={aberto} aoFechar={aoFechar} rotulo={`Galeria de fotos: ${titulo}`} className="h-[100dvh] w-screen" fecharFora={false}>
      <div className="on-dark flex h-full flex-col bg-petroleo-900 text-branco">
        <div className="flex items-center justify-between px-4 py-3 sm:px-6">
          <p className="text-sm text-branco/75" aria-live="polite">
            <span className="font-serif text-lg text-branco">{titulo}</span>
            <span className="ml-3 tabular-nums">
              {i + 1} de {fotos.length}
            </span>
          </p>
          <button type="button" onClick={aoFechar} className="inline-flex h-11 items-center gap-2 rounded-full px-3 hover:bg-branco/10" autoFocus>
            <X className="h-5 w-5" /> <span className="text-sm">Fechar</span>
          </button>
        </div>
        <div
          className="relative flex-1 overflow-hidden"
          onPointerDown={(e) => (toque.current = e.clientX)}
          onPointerUp={(e) => {
            if (toque.current == null) return
            const dx = e.clientX - toque.current
            if (Math.abs(dx) > 50) ir(dx < 0 ? 1 : -1)
            toque.current = null
          }}
        >
          <AnimatePresence initial={false} custom={dir} mode="popLayout">
            {imagensGenericas ? (
              <motion.div
                key={f.id + i}
                custom={dir}
                initial={{ opacity: 0, x: dir * 60 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: dir * -60 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0"
              >
                <Ilustracao cena={f.cena} id={f.id} rotulo={f.alt} conter className="h-full w-full" />
              </motion.div>
            ) : (
            <motion.img
              key={f.id + i}
              src={urlFoto(f.id, 1920, 80)}
              srcSet={srcSetFoto(f.id)}
              sizes="100vw"
              alt={f.alt}
              custom={dir}
              initial={{ opacity: 0, x: dir * 60 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: dir * -60 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0 h-full w-full select-none object-contain"
              draggable={false}
            />
            )}
          </AnimatePresence>
          <button type="button" onClick={() => ir(-1)} aria-label="Foto anterior" className="absolute left-3 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-petroleo-900/60 backdrop-blur hover:bg-petroleo">
            <ChevronLeft className="h-6 w-6" />
          </button>
          <button type="button" onClick={() => ir(1)} aria-label="Próxima foto" className="absolute right-3 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-petroleo-900/60 backdrop-blur hover:bg-petroleo">
            <ChevronRight className="h-6 w-6" />
          </button>
        </div>
        <div className="px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 sm:px-6">
          <p className="text-sm text-branco/80">
            {f.alt}. <Credito foto={f} className="text-branco/55" /> Imagem ilustrativa.
          </p>
          <ul className="sem-barra mt-3 flex gap-2 relative overflow-x-auto" aria-label="Miniaturas">
            {fotos.map((m, n) => (
              <li key={m.id + n}>
                <button
                  type="button"
                  onClick={() => {
                    setDir(n > i ? 1 : -1)
                    setI(n)
                  }}
                  aria-label={`Ver foto ${n + 1}: ${m.alt}`}
                  aria-current={n === i}
                  className={`block h-14 w-20 overflow-hidden rounded-[2px] ring-offset-2 ring-offset-petroleo-900 transition-opacity ${n === i ? 'ring-2 ring-champagne' : 'opacity-55 hover:opacity-100'}`}
                >
                  <Img foto={m} decorativa sizes="80px" larguraMax={480} className="h-full w-full" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Dialogo>
  )
}
