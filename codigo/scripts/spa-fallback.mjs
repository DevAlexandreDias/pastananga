// GitHub Pages: rotas profundas (/imovel/PM-1042) chegam ao 404.html, que redireciona
// para a raiz do site com a rota na query (?/imovel/PM-1042); o main.tsx restaura o endereço.
// Funciona com qualquer nome de repositório. Baseado em rafgraph/spa-github-pages (MIT).
import { writeFileSync } from 'node:fs'
const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>PruMar</title>
<meta name="robots" content="noindex, nofollow">
<script>
  var l = window.location;
  var manter = l.hostname.endsWith('github.io') ? 1 : 0;
  var partes = l.pathname.split('/');
  l.replace(l.protocol + '//' + l.host + partes.slice(0, 1 + manter).join('/') + '/?/' +
    partes.slice(1 + manter).join('/').replace(/&/g, '~and~') +
    (l.search ? '&' + l.search.slice(1).replace(/&/g, '~and~') : '') + l.hash);
</script></head><body></body></html>`
writeFileSync('dist/404.html', html)
writeFileSync('dist/.nojekyll', '') // GitHub Pages: publicar os arquivos como estão
console.log('dist/404.html criado (redirecionamento de SPA)')
