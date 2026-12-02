import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

import { readFileSync } from 'node:fs'

// favicon embutido na prévia (arquivo único não tem a pasta public ao lado)
const faviconEmbutido: Plugin = {
  name: 'prumar-favicon-embutido',
  apply: 'build',
  transformIndexHtml(html) {
    const svg = readFileSync('public/favicon.svg', 'utf8')
    return html.replace(/href="[^"]*favicon\.svg"/, `href="data:image/svg+xml,${encodeURIComponent(svg)}"`)
  },
}

// PREVIA=1: gera um único index.html autocontido (rotas por hash) para abrir no navegador sem servidor.
const previa = process.env.PREVIA === '1'

// Content-Security-Policy aplicada só no build (o dev server do Vite usa scripts inline).
// Em produção, prefira enviar estes cabeçalhos pelo servidor/CDN (ver README).
const csp: Plugin = {
  name: 'prumar-csp',
  apply: 'build',
  transformIndexHtml(html) {
    const policy = [
      "default-src 'self'",
      "img-src 'self' data: https://images.unsplash.com",
      "style-src 'self' 'unsafe-inline'",
      "font-src 'self'",
      "script-src 'self'",
      "connect-src 'self'",
      'frame-src https://www.openstreetmap.org',
      "base-uri 'self'",
      "form-action 'self'",
    ].join('; ')
    return html.replace(
      '<!-- CSP -->',
      `<meta http-equiv="Content-Security-Policy" content="${policy}" />`,
    )
  },
}

const vendor = {
  rolldownOptions: {
    output: {
      // bibliotecas em arquivos próprios: melhor cache entre versões do site
      codeSplitting: {
        groups: [
          { name: 'react', test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/ },
          { name: 'motion', test: /node_modules[\\/](framer-motion|motion-dom|motion-utils)[\\/]/ },
        ],
      },
    },
  },
}

export default defineConfig({
  // Para GitHub Pages em subpasta: BASE_PATH=/nome-do-repo/ npm run build
  base: previa ? './' : (process.env.BASE_PATH ?? '/'),
  // a prévia é um arquivo local: sem CSP (os scripts ficam embutidos no HTML)
  plugins: previa ? [react(), tailwindcss(), viteSingleFile(), faviconEmbutido] : [react(), tailwindcss(), csp],
  define: previa ? { 'import.meta.env.VITE_ROUTER': JSON.stringify('hash'), 'import.meta.env.VITE_IMAGENS': JSON.stringify('genericas') } : {},
  build: previa ? { outDir: 'dist-previa', assetsInlineLimit: 100_000_000 } : vendor,
  test: { environment: 'node', include: ['src/**/*.test.ts'] },
} as Parameters<typeof defineConfig>[0])
