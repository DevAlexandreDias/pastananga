import { Link } from 'react-router-dom'
import { imoveis } from '../../data/properties'
import { ordenar } from '../../lib/catalogo'
import { CartaoImovel } from '../property/Cartao'

/** Seleção editorial assimétrica (desktop) e carrossel (celular). */
export function Destaques() {
  const sel = ordenar(imoveis.filter((i) => i.destaque), 'relevancia').slice(0, 4)
  const layout = [
    { col: 'lg:col-span-7', prop: 'aspect-[4/3]', sizes: '(min-width: 1024px) 56vw, 82vw' },
    { col: 'lg:col-span-4 lg:col-start-9 lg:mt-28', prop: 'aspect-[4/5]', sizes: '(min-width: 1024px) 32vw, 82vw' },
    { col: 'lg:col-span-4 lg:col-start-2 lg:-mt-10', prop: 'aspect-[4/5]', sizes: '(min-width: 1024px) 32vw, 82vw' },
    { col: 'lg:col-span-6 lg:col-start-7 lg:mt-20', prop: 'aspect-[4/3]', sizes: '(min-width: 1024px) 48vw, 82vw' },
  ]
  return (
    <section aria-labelledby="destaques-titulo" className="pb-24 pt-24 lg:pb-32 lg:pt-32">
      <div className="mx-auto max-w-[90rem] px-5 sm:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 id="destaques-titulo" className="display text-[clamp(2.25rem,5vw,4.5rem)] text-petroleo">
              Uma seleção para começar.
            </h2>
            <p className="mt-4 max-w-lg text-lg text-grafite-600">
              Imóveis escolhidos para mostrar a diversidade do catálogo, da cobertura no Altiplano ao studio perto da orla.
            </p>
          </div>
          <Link to="/imoveis" className="inline-flex min-h-11 items-center text-mare underline underline-offset-4">
            Ver todos os imóveis
          </Link>
        </div>
        <p className="mt-3 text-sm text-grafite-600">Catálogo de demonstração: imóveis e valores ilustrativos.</p>

        <ul className="sem-barra -mx-5 mt-12 flex snap-x snap-mandatory scroll-px-5 gap-5 relative overflow-x-auto px-5 pb-4 sm:-mx-8 sm:scroll-px-8 sm:px-8 lg:mx-0 lg:grid lg:grid-cols-12 lg:gap-x-8 lg:gap-y-0 lg:overflow-visible lg:px-0">
          {sel.map((i, n) => (
            <li key={i.codigo} className={`w-[82vw] max-w-md shrink-0 snap-start lg:w-auto lg:max-w-none ${layout[n].col}`}>
              <CartaoImovel imovel={i} proporcao={layout[n].prop} sizes={layout[n].sizes} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
