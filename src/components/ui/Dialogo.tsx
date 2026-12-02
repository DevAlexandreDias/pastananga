import { useEffect, useRef, type ReactNode } from 'react'

interface Props {
  aberto: boolean
  aoFechar: () => void
  rotulo: string
  children: ReactNode
  className?: string
  /** fecha ao clicar fora (desligar quando houver dados digitados) */
  fecharFora?: boolean
}

/**
 * Diálogo modal nativo (<dialog>): foco preso, Esc fecha, foco devolvido ao
 * elemento que abriu. Sem dependências extras.
 */
export function Dialogo({ aberto, aoFechar, rotulo, children, className = '', fecharFora = true }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const anterior = useRef<Element | null>(null)

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (aberto && !d.open) {
      anterior.current = document.activeElement
      d.showModal()
      document.documentElement.style.overflow = 'hidden'
    } else if (!aberto && d.open) {
      d.close()
    }
    return () => {
      document.documentElement.style.overflow = ''
    }
  }, [aberto])

  return (
    <dialog
      ref={ref}
      aria-label={rotulo}
      onClose={() => {
        document.documentElement.style.overflow = ''
        aoFechar()
        ;(anterior.current as HTMLElement | null)?.focus?.()
      }}
      onCancel={(e) => {
        e.preventDefault()
        aoFechar()
      }}
      onClick={(e) => {
        if (fecharFora && e.target === ref.current) aoFechar()
      }}
      className={`m-auto max-h-[100dvh] max-w-[100vw] overflow-visible bg-transparent p-0 text-grafite backdrop:bg-transparent ${className}`}
    >
      {aberto ? children : null}
    </dialog>
  )
}
