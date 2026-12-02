import { createContext, useContext } from 'react'

/** Sequência de abertura cinematográfica: só na primeira visita à home na sessão. */
export const IntroCtx = createContext(false)
export const useIntro = () => useContext(IntroCtx)

const CHAVE = 'prumar:intro-vista'
export function deveExibirIntro(caminho: string) {
  if (caminho !== '/') return false
  if (typeof window === 'undefined') return false
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  try {
    return sessionStorage.getItem(CHAVE) !== '1'
  } catch {
    return true
  }
}
export function marcarIntroVista() {
  try {
    sessionStorage.setItem(CHAVE, '1')
  } catch {
    /* ignora */
  }
}
