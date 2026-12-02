import { usePagina } from '../hooks/usePagina'
import { BotaoLink } from '../components/ui/Botao'
import { Simbolo } from '../components/brand/Logo'

export default function NaoEncontrada({ mensagem }: { mensagem?: string }) {
  usePagina('Página não encontrada', { indexar: false })
  return (
    <section className="malha mx-auto flex min-h-[80svh] max-w-[90rem] flex-col justify-center px-5 pb-24 pt-32 sm:px-8">
      <Simbolo className="h-14 w-12" />
      <h1 className="display mt-8 text-[clamp(2.5rem,6vw,5rem)] text-petroleo">Este endereço não existe.</h1>
      <p className="mt-4 max-w-lg text-lg text-grafite-600">
        {mensagem ?? 'O link pode ter mudado ou o imóvel saiu do catálogo.'} Que tal começar pela busca ou falar com um corretor?
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <BotaoLink to="/imoveis">Ver imóveis</BotaoLink>
        <BotaoLink to="/" variante="secundario">
          Ir para o início
        </BotaoLink>
      </div>
    </section>
  )
}
