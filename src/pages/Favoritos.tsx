import { Heart } from 'lucide-react'
import { useApp } from '../store/AppStore'
import { imovelPorCodigo } from '../data/properties'
import { usePagina } from '../hooks/usePagina'
import { CartaoImovel } from '../components/property/Cartao'
import { Botao, BotaoExterno, BotaoLink } from '../components/ui/Botao'
import { linkWhatsApp, mensagemAtendimento } from '../lib/whatsapp'

export default function Favoritos() {
  usePagina('Seus favoritos')
  const { favoritos, comparar, alternarComparar } = useApp()
  const lista = favoritos.map(imovelPorCodigo).filter((x) => x != null)
  const compararTodos = () => lista.slice(0, 3).forEach((i) => !comparar.includes(i.codigo) && alternarComparar(i.codigo))
  return (
    <div className="mx-auto max-w-[90rem] px-5 pb-28 pt-28 sm:px-8 lg:pt-36">
      <h1 className="display text-[clamp(2.25rem,5vw,4.25rem)] text-petroleo">Seus favoritos</h1>
      <p className="mt-3 max-w-xl text-grafite-600">
        Ficam salvos neste navegador. Nenhum dado pessoal é guardado: só os códigos dos imóveis.
      </p>
      {lista.length === 0 ? (
        <div className="mt-12 rounded-[3px] border border-dashed border-linha px-6 py-16 text-center">
          <Heart className="mx-auto h-8 w-8 text-champagne-700" strokeWidth={1.4} aria-hidden="true" />
          <h2 className="mt-4 font-serif text-2xl text-petroleo">Você ainda não salvou imóveis</h2>
          <p className="mx-auto mt-2 max-w-md text-grafite-600">Toque no coração de um imóvel para guardá-lo aqui e comparar depois.</p>
          <BotaoLink to="/imoveis" className="mt-6">
            Explorar imóveis
          </BotaoLink>
        </div>
      ) : (
        <>
          <div className="mt-8 flex flex-wrap gap-3">
            {lista.length > 1 && (
              <Botao variante="secundario" onClick={compararTodos}>
                Comparar {Math.min(lista.length, 3)} primeiros
              </Botao>
            )}
            <BotaoExterno
              href={linkWhatsApp(mensagemAtendimento(`Gostaria de saber mais sobre estes imóveis: ${lista.map((i) => i.codigo).join(', ')}.`))}
              variante="primario"
            >
              Enviar lista a um corretor
            </BotaoExterno>
          </div>
          <ul className="mt-12 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {lista.map((i) => (
              <li key={i.codigo}>
                <CartaoImovel imovel={i} titulo="h2" />
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}
