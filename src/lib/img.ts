const larguras = [480, 768, 1080, 1440, 1920, 2560]

export const urlFoto = (id: string, w = 1440, q = 72) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=${q}`

export const srcSetFoto = (id: string, max = 2560) =>
  larguras
    .filter((w) => w <= max)
    .map((w) => `${urlFoto(id, w)} ${w}w`)
    .join(', ')
