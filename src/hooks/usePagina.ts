import { useEffect } from 'react'

/** Atualiza <title>, descrição e robots a cada rota (SPA acessível e com SEO básico). */
export function usePagina(titulo: string, opcoes: { descricao?: string; indexar?: boolean } = {}) {
  const { descricao, indexar = true } = opcoes
  useEffect(() => {
    document.title = titulo.includes('PruMar') ? titulo : `${titulo} | PruMar Negócios Imobiliários`
    let robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]')
    // protótipo: fora dos buscadores por padrão (VITE_INDEXAR=sim libera na versão oficial)
    if (!indexar || import.meta.env.VITE_INDEXAR !== 'sim') {
      if (!robots) {
        robots = document.createElement('meta')
        robots.name = 'robots'
        document.head.appendChild(robots)
      }
      robots.content = 'noindex, nofollow'
    } else robots?.remove()
    if (descricao) document.querySelector('meta[name="description"]')?.setAttribute('content', descricao)
  }, [titulo, descricao, indexar])
}
