import { useState, type CSSProperties } from 'react'
import type { Foto } from '../../data/types'
import { srcSetFoto, urlFoto } from '../../lib/img'
import { Ilustracao, imagensGenericas } from './Ilustracao'

interface Props {
  foto: Foto
  sizes?: string
  className?: string
  style?: CSSProperties
  prioridade?: boolean
  /** alt vazio quando a imagem é decorativa (o texto ao lado já descreve) */
  decorativa?: boolean
  larguraMax?: number
}

/** Imagem responsiva com srcset, lazy loading e fallback elegante se o CDN falhar. */
export function Img({ foto, sizes = '100vw', className = '', style, prioridade, decorativa, larguraMax }: Props) {
  const [erro, setErro] = useState(false)
  if (imagensGenericas)
    return (
      <div className={`overflow-hidden bg-areia ${className}`} style={style}>
        <Ilustracao cena={foto.cena} id={foto.id} rotulo={decorativa ? undefined : foto.alt} className="h-full w-full" />
      </div>
    )
  if (erro)
    return (
      <div
        role={decorativa ? undefined : 'img'}
        aria-label={decorativa ? undefined : foto.alt}
        className={`malha flex items-end bg-areia p-4 text-xs text-grafite-600 ${className}`}
        style={style}
      >
        <span aria-hidden="true">Imagem indisponível no momento</span>
      </div>
    )
  return (
    <img
      src={urlFoto(foto.id, 1440)}
      srcSet={srcSetFoto(foto.id, larguraMax)}
      sizes={sizes}
      alt={decorativa ? '' : foto.alt}
      loading={prioridade ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={prioridade ? 'high' : 'auto'}
      onError={() => setErro(true)}
      className={`bg-areia object-cover ${className}`}
      style={style}
    />
  )
}

export function Credito({ foto, className = '' }: { foto: Foto; className?: string }) {
  if (imagensGenericas) return <span className={`text-[0.6875rem] leading-tight ${className}`}>Ilustração genérica</span>
  return (
    <span className={`text-[0.6875rem] leading-tight ${className}`}>
      Foto: {foto.autor}, Unsplash{foto.local ? `. ${foto.local}` : ''}
    </span>
  )
}
