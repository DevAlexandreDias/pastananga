import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'

/**
 * Visibilidade dos botões flutuantes (Assistente e selo do protótipo):
 * - na home, só aparecem depois do hero e somem sobre cenas imersivas
 *   marcadas com data-sem-flutuantes;
 * - no celular e tablet, se recolhem enquanto a pessoa rola para baixo
 *   (para não cobrir o conteúdo) e voltam ao rolar para cima.
 */
export function useAposHero() {
  const { pathname } = useLocation()
  const naHome = pathname === '/'
  const [passou, setPassou] = useState(!naHome)
  const [descendo, setDescendo] = useState(false)

  useEffect(() => {
    let ultimo = window.scrollY
    const compacto = window.matchMedia('(max-width: 1023px)')
    const f = () => {
      const y = window.scrollY
      const cena = document.querySelector('[data-sem-flutuantes]')?.getBoundingClientRect()
      const sobreCena = naHome && !!cena && cena.top < window.innerHeight * 0.5 && cena.bottom > window.innerHeight * 0.9
      setPassou(!naHome || (y > window.innerHeight * 0.55 && !sobreCena))
      const delta = y - ultimo
      if (Math.abs(delta) > 8) {
        const fimDaPagina = window.innerHeight + y >= document.documentElement.scrollHeight - 40
        setDescendo(compacto.matches && delta > 0 && y > 160 && !fimDaPagina)
        ultimo = y
      }
    }
    f()
    window.addEventListener('scroll', f, { passive: true })
    return () => window.removeEventListener('scroll', f)
  }, [naHome])

  return passou && !descendo
}
