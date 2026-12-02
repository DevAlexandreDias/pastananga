import { Link } from 'react-router-dom'
import type { Imovel } from '../../data/types'
import { Img } from '../ui/Img'
import { BotaoComparar, BotaoFavorito } from './Acoes'
import { Medidas } from './Medidas'
import { bairroLabel, caracteristicaLabel, statusLabel, tipoLabel } from '../../lib/labels'
import { precoImovel } from '../../lib/format'

interface Props {
  imovel: Imovel
  proporcao?: string
  sizes?: string
  titulo?: 'h2' | 'h3'
}

/** Card editorial: foto grande, hover amplia a imagem e revela características. */
export function CartaoImovel({ imovel: i, proporcao = 'aspect-[4/5]', sizes = '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw', titulo: T = 'h3' }: Props) {
  return (
    <article className="group relative flex flex-col">
      <div className={`relative overflow-hidden rounded-[var(--radius-foto)] bg-areia ${proporcao}`}>
        <Img
          foto={i.fotos[0]}
          sizes={sizes}
          decorativa
          className="absolute inset-0 h-full w-full transition-transform duration-[1100ms] ease-[var(--ease-arq)] group-hover:scale-[1.045] motion-reduce:transition-none"
        />
        <div className="absolute inset-x-0 top-0 flex items-start justify-between p-3">
          <span className="rounded-full bg-branco/92 px-2.5 py-1 text-xs text-petroleo backdrop-blur">{statusLabel[i.status]}</span>
          <BotaoFavorito codigo={i.codigo} nome={i.nome} />
        </div>
        {/* revelado no hover (desktop); no toque as informações seguem abaixo */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 hidden translate-y-3 bg-gradient-to-t from-petroleo-900/85 via-petroleo-900/50 to-transparent p-4 pt-16 opacity-0 transition-[opacity,transform] duration-500 ease-[var(--ease-arq)] group-hover:translate-y-0 group-hover:opacity-100 [@media(hover:hover)]:block">
          <p className="text-sm text-branco/95">{i.resumo}</p>
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {i.caracteristicas.slice(0, 4).map((c) => (
              <li key={c} className="rounded-full border border-branco/35 px-2 py-0.5 text-xs text-branco/90">
                {caracteristicaLabel[c]}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="flex flex-1 flex-col pt-4">
        <p className="rotulo flex justify-between gap-3 text-grafite-600">
          <span>
            {bairroLabel[i.bairro]}, {tipoLabel[i.tipo].toLowerCase()}
          </span>
          <span className="tabular-nums">{i.codigo}</span>
        </p>
        <T className="mt-1.5 text-[1.5rem] text-petroleo">
          <Link
            to={`/imovel/${i.codigo}`}
            className="rounded-sm after:absolute after:inset-0 after:content-[''] focus-visible:outline-offset-4"
          >
            {i.nome}
          </Link>
        </T>
        <Medidas imovel={i} className="mt-3" />
        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <p className="text-[1.0625rem] font-medium text-grafite">{precoImovel(i)}</p>
          <BotaoComparar codigo={i.codigo} nome={i.nome} />
        </div>
        <p className="mt-2 flex items-center justify-between border-t border-linha pt-3 text-sm">
          <span className="text-mare underline decoration-mare/40 underline-offset-4 group-hover:decoration-mare">Conhecer imóvel</span>
          <span className="text-xs text-grafite-600">Exemplo ilustrativo</span>
        </p>
      </div>
    </article>
  )
}
