import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Info, Scale, X } from 'lucide-react'
import { useApp } from '../../store/AppStore'
import { imovelPorCodigo } from '../../data/properties'
import { useAposHero } from '../../hooks/useAposHero'
import { Img } from '../ui/Img'
import { classesBotao } from '../ui/Botao'

/** Selo do protótipo: deixa claro que os dados são ilustrativos. Remover na produção. */
export function SeloPrototipo() {
  const [aberto, setAberto] = useState(false)
  const visivel = useAposHero()
  return (
    <div
      className={`no-print fixed bottom-[calc(var(--base-flutuante,0px)+var(--base-imovel,0px)+1rem)] lg:bottom-[calc(var(--base-flutuante,0px)+1rem)] left-4 z-30 transition-[bottom,opacity,transform] duration-300 ${
        visivel || aberto ? 'opacity-100' : 'pointer-events-none translate-y-2 opacity-0'
      }`}
    >
      <AnimatePresence>
        {aberto && (
          <motion.div
            id="selo-prototipo"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="absolute bottom-full left-0 mb-2 w-[min(20rem,calc(100vw-2rem))] rounded-md border border-linha bg-branco p-4 text-sm shadow-[0_18px_40px_-20px_rgb(17_38_45/0.45)]"
          >
            <p className="font-medium text-petroleo">Protótipo KODEX para a PruMar</p>
            <p className="mt-1 text-grafite-600">
              Imóveis, valores, interessados e corretores são ilustrativos. A identidade visual é uma proposta da KODEX e não substitui a marca oficial.
            </p>
            <p className="mt-3 rotulo text-grafite-600">Para a apresentação</p>
            <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
              <Link className="text-mare underline underline-offset-4" to="/painel" onClick={() => setAberto(false)}>
                Painel dos corretores
              </Link>
              <Link className="text-mare underline underline-offset-4" to="/proposta-kodex" onClick={() => setAberto(false)}>
                Proposta KODEX
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <button
        type="button"
        onClick={() => setAberto((v) => !v)}
        aria-expanded={aberto}
        aria-controls="selo-prototipo"
        className="inline-flex h-10 items-center gap-2 rounded-full border border-petroleo/15 bg-branco/95 px-3.5 text-[0.8125rem] text-petroleo shadow-sm backdrop-blur hover:border-petroleo/40"
      >
        {aberto ? <X className="h-4 w-4" /> : <Info className="h-4 w-4" />}
        Protótipo
      </button>
    </div>
  )
}

export function Avisos() {
  const { toasts } = useApp()
  return (
    <div aria-live="polite" role="status" className="pointer-events-none fixed inset-x-0 top-20 z-50 flex flex-col items-center gap-2 px-4">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.p
            key={t.id}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="rounded-full bg-petroleo px-4 py-2 text-sm text-branco shadow-lg"
          >
            {t.texto}
          </motion.p>
        ))}
      </AnimatePresence>
    </div>
  )
}

/** Bandeja de comparação: aparece quando há imóveis selecionados. */
export function BandejaComparar() {
  const { comparar, alternarComparar, limparComparar } = useApp()
  const itens = comparar.map(imovelPorCodigo).filter(Boolean)
  return (
    <AnimatePresence>
      {itens.length > 0 && (
        <motion.aside
          aria-label="Imóveis para comparar"
          initial={{ y: '110%' }}
          animate={{ y: 0 }}
          exit={{ y: '110%' }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-linha bg-branco/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md"
        >
          <div className="mx-auto flex max-w-[90rem] items-center gap-3 px-4 py-3 sm:px-8">
            <Scale className="hidden h-5 w-5 shrink-0 text-mare sm:block" strokeWidth={1.6} />
            <ul className="flex min-w-0 flex-1 gap-2 relative overflow-x-auto sem-barra">
              {itens.map((i) => (
                <li key={i!.codigo} className="flex shrink-0 items-center gap-2 rounded-full border border-linha bg-white py-1 pl-1 pr-2">
                  <Img foto={i!.fotos[0]} decorativa sizes="40px" larguraMax={480} className="h-8 w-8 rounded-full" />
                  <span className="max-w-[9rem] truncate text-sm">{i!.nome}</span>
                  <button
                    type="button"
                    onClick={() => alternarComparar(i!.codigo)}
                    aria-label={`Remover ${i!.nome} da comparação`}
                    className="grid h-7 w-7 place-items-center rounded-full hover:bg-areia"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
              {Array.from({ length: 3 - itens.length }).map((_, n) => (
                <li key={n} aria-hidden="true" className="hidden h-10 w-32 shrink-0 rounded-full border border-dashed border-linha md:block" />
              ))}
            </ul>
            <button type="button" onClick={limparComparar} className="hidden text-sm text-grafite-600 underline underline-offset-4 sm:block">
              Limpar
            </button>
            <Link to="/comparar" className={classesBotao('primario', 'sm', 'shrink-0')}>
              Comparar ({itens.length})
            </Link>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
