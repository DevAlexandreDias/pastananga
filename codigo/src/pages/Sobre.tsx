import { usePagina } from '../hooks/usePagina'
import { Chamada, SobreResumo } from '../components/home/Sobre'
import { cidade } from '../data/photos'
import { Img, Credito } from '../components/ui/Img'

export default function Sobre() {
  usePagina('Sobre a PruMar', { descricao: 'Conheça a PruMar Negócios Imobiliários, em Tambaú, João Pessoa. CRECI-PB 1446-J.' })
  return (
    <>
      <header className="mx-auto max-w-[90rem] px-5 pb-12 pt-28 sm:px-8 lg:pt-36">
        <h1 className="display max-w-[18ch] text-[clamp(2.75rem,6.5vw,6rem)] text-petroleo">Uma imobiliária que conhece cada endereço.</h1>
        <figure className="mt-12">
          <Img foto={cidade.tambau} sizes="100vw" prioridade className="aspect-[16/9] w-full rounded-[2px] md:aspect-[21/9]" />
          <figcaption className="mt-2 text-grafite-600">
            <Credito foto={cidade.tambau} />
          </figcaption>
        </figure>
      </header>
      <SobreResumo completo />
      <Chamada />
    </>
  )
}
