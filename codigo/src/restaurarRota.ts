// GitHub Pages: o 404.html redireciona rotas profundas para /?/rota; aqui restauramos o endereço.
const l = window.location
if (l.search.startsWith('?/')) {
  const [rota, ...resto] = l.search.slice(2).split('&')
  const consulta = resto.length ? `?${resto.join('&').replace(/~and~/g, '&')}` : ''
  window.history.replaceState(null, '', l.pathname.replace(/\/?$/, '/') + rota.replace(/~and~/g, '&') + consulta + l.hash)
}

export {}
