import { Link } from 'react-router-dom'
import { MessageCircle, MapPin } from 'lucide-react'
import { prumar } from '../../config/site'
import { linkWhatsApp, mensagemAtendimento } from '../../lib/whatsapp'
import { BotaoExterno, Botao } from '../ui/Botao'

const principios = [
  {
    titulo: 'Atendimento personalizado',
    texto: 'Um corretor acompanha cada cliente, com conversa direta e no ritmo de quem está decidindo.',
  },
  {
    titulo: 'Transparência',
    texto: 'Valores, custos e documentação apresentados com clareza antes de cada passo.',
  },
  {
    titulo: 'Conhecimento de João Pessoa',
    texto: 'Leitura dos bairros, da orla e dos empreendimentos para orientar compradores e investidores.',
  },
  {
    titulo: 'Relações duradouras',
    texto: 'A confiança construída com quem compra, vende, aluga e investe é a base do trabalho.',
  },
]

export const jornada = [
  { titulo: 'Busca', texto: 'Entendemos objetivo, região e faixa de investimento.' },
  { titulo: 'Visita', texto: 'Agendamos no dia e turno que funcionam para você.' },
  { titulo: 'Proposta', texto: 'Apoio na negociação com proprietários e incorporadoras.' },
  { titulo: 'Documentação', texto: 'Orientação sobre certidões, contrato e financiamento.' },
  { titulo: 'Chaves', texto: 'Acompanhamento até a conclusão do negócio.' },
]

export function SobreResumo({ completo }: { completo?: boolean }) {
  return (
    <section aria-labelledby="sobre-titulo" className="bg-areia-50 py-24 lg:py-32">
      <div className="mx-auto max-w-[90rem] px-5 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 id="sobre-titulo" className="display text-[clamp(2.25rem,4.6vw,4rem)] text-petroleo">
              Da primeira busca à entrega das chaves.
            </h2>
            <p className="mt-6 max-w-[36rem] text-lg leading-relaxed text-grafite-600">
              A PruMar Negócios Imobiliários atua no mercado de João Pessoa com imóveis residenciais, empreendimentos e oportunidades de investimento de
              médio e alto padrão. O trabalho é feito de perto: cada cliente tem um corretor que acompanha a escolha, as visitas, a negociação e a
              documentação.
            </p>
            <p className="mt-6 text-sm text-grafite-600">
              {prumar.creci}
              <br />
              {prumar.endereco.linha1}, {prumar.endereco.linha2}
            </p>
            {!completo && (
              <Link to="/sobre" className="mt-6 inline-flex min-h-11 items-center text-mare underline underline-offset-4">
                Conhecer a PruMar
              </Link>
            )}
          </div>
          <ul className="grid gap-px self-start overflow-hidden rounded-[3px] bg-linha sm:grid-cols-2 lg:col-span-6 lg:col-start-7">
            {principios.map((p) => (
              <li key={p.titulo} className="bg-areia-50 p-6 lg:p-8">
                <h3 className="font-serif text-2xl text-petroleo">{p.titulo}</h3>
                <p className="mt-2 text-grafite-600">{p.texto}</p>
              </li>
            ))}
          </ul>
        </div>

        {completo && (
          <div className="mt-24">
            <h2 className="text-[clamp(1.75rem,3vw,2.5rem)] text-petroleo">Como acompanhamos você</h2>
            <ol className="mt-8 grid gap-6 md:grid-cols-5">
              {jornada.map((j, n) => (
                <li key={j.titulo} className="border-t border-petroleo/25 pt-4">
                  <span className="rotulo tabular-nums text-champagne-700">Etapa {n + 1}</span>
                  <h3 className="mt-2 font-serif text-xl text-petroleo">{j.titulo}</h3>
                  <p className="mt-1 text-[0.9375rem] text-grafite-600">{j.texto}</p>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </section>
  )
}

export const abrirAssistente = () => window.dispatchEvent(new CustomEvent('prumar:abrir-assistente'))

export function Chamada() {
  return (
    <section aria-labelledby="chamada-titulo" className="py-24 lg:py-32">
      <div className="mx-auto grid max-w-[90rem] gap-8 px-5 sm:px-8 lg:grid-cols-12 lg:items-end">
        <h2 id="chamada-titulo" className="display text-[clamp(2rem,4.4vw,3.75rem)] text-petroleo lg:col-span-6">
          Prefere conversar com alguém?
        </h2>
        <div className="lg:col-span-6">
          <p className="max-w-lg text-lg text-grafite-600">
            Fale com um corretor pelo WhatsApp, use o Assistente PruMar para começar a busca ou visite o escritório no Shopping Pirâmide, em Tambaú.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <BotaoExterno href={linkWhatsApp(mensagemAtendimento())} tamanho="lg">
              <MessageCircle className="h-5 w-5" strokeWidth={1.6} /> Falar no WhatsApp
            </BotaoExterno>
            <Botao variante="secundario" tamanho="lg" onClick={abrirAssistente}>
              Abrir Assistente PruMar
            </Botao>
            <Link to="/atendimento" className="inline-flex min-h-14 items-center gap-2 px-2 text-mare underline underline-offset-4">
              <MapPin className="h-4 w-4" /> Endereço e contatos
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
