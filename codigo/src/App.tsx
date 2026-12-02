import { lazy } from 'react'
import { createBrowserRouter, createHashRouter, createMemoryRouter, RouterProvider } from 'react-router-dom'
import { AppStoreProvider } from './store/AppStore'
import { Layout } from './components/layout/Layout'
import Home from './pages/Home'

const Catalogo = lazy(() => import('./pages/Catalogo'))
const ImovelPagina = lazy(() => import('./pages/ImovelPagina'))
const Favoritos = lazy(() => import('./pages/Favoritos'))
const Comparar = lazy(() => import('./pages/Comparar'))
const Sobre = lazy(() => import('./pages/Sobre'))
const Atendimento = lazy(() => import('./pages/Atendimento'))
const Painel = lazy(() => import('./pages/Painel'))
const Proposta = lazy(() => import('./pages/Proposta'))
const NaoEncontrada = lazy(() => import('./pages/NaoEncontrada'))

// Prévia em arquivo único usa rotas por hash (#/imoveis); o site publicado usa rotas normais.
const porHash = import.meta.env.VITE_ROUTER === 'hash'
const rotas = [
    {
      element: <Layout />,
      children: [
        { path: '/', element: <Home /> },
        { path: '/imoveis', element: <Catalogo /> },
        { path: '/imovel/:codigo', element: <ImovelPagina /> },
        { path: '/favoritos', element: <Favoritos /> },
        { path: '/comparar', element: <Comparar /> },
        { path: '/sobre', element: <Sobre /> },
        { path: '/atendimento', element: <Atendimento /> },
        // Rotas internas do protótipo (fora da navegação pública, com noindex)
        { path: '/painel', element: <Painel /> },
        { path: '/proposta-kodex', element: <Proposta /> },
        { path: '*', element: <NaoEncontrada /> },
      ],
    },
]
// Visualizadores embutidos (about:srcdoc, blob:) não têm um endereço utilizável: rotas ficam em memória.
const enderecoUtilizavel = /^(https?|file):$/.test(window.location.protocol)
const router = porHash
  ? enderecoUtilizavel
    ? createHashRouter(rotas)
    : createMemoryRouter(rotas)
  : createBrowserRouter(rotas, { basename: baseDoSite() })

/**
 * Pasta do site. No GitHub Pages (usuario.github.io/NOME-DO-REPO/) é detectada
 * pelo endereço, então o repositório pode ser renomeado sem novo build.
 */
function baseDoSite() {
  if (import.meta.env.BASE_URL !== './') return import.meta.env.BASE_URL.replace(/\/$/, '') || '/'
  if (!window.location.hostname.endsWith('github.io')) return '/'
  const pasta = window.location.pathname.split('/')[1]
  return pasta ? `/${pasta}` : '/'
}

export default function App() {
  return (
    <AppStoreProvider>
      <RouterProvider router={router} />
    </AppStoreProvider>
  )
}
