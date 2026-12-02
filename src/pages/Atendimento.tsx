import { Mail, MapPin, MessageCircle } from 'lucide-react'
import { usePagina } from '../hooks/usePagina'
import { prumar } from '../config/site'
import { linkWhatsApp, mensagemAtendimento } from '../lib/whatsapp'
import { BotaoExterno, Botao } from '../components/ui/Botao'
import { abrirAssistente } from '../components/home/Sobre'

export default function Atendimento() {
  usePagina('Atendimento', { descricao: 'Fale com a PruMar pelo WhatsApp (83) 99909-5422 ou visite o escritório no Shopping Pirâmide, em Tambaú.' })
  const canais = [
    {
      icone: MessageCircle,
      titulo: 'WhatsApp',
      texto: prumar.telefoneExibicao,
      acao: <BotaoExterno href={linkWhatsApp(mensagemAtendimento())}>Conversar no WhatsApp</BotaoExterno>,
    },
    {
      icone: Mail,
      titulo: 'E-mail',
      texto: prumar.email,
      acao: (
        <a href={`mailto:${prumar.email}`} className="inline-flex min-h-12 items-center text-mare underline underline-offset-4">
          Escrever um e-mail
        </a>
      ),
    },
    {
      icone: MapPin,
      titulo: 'Escritório',
      texto: `${prumar.endereco.linha1}, ${prumar.endereco.linha2}`,
      acao: (
        <a
          href={`https://www.openstreetmap.org/search?query=${encodeURIComponent('Shopping Pirâmide, Avenida Antônio Lira, 300, João Pessoa')}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-12 items-center text-mare underline underline-offset-4"
        >
          Ver no mapa
        </a>
      ),
    },
  ]
  return (
    <div className="mx-auto max-w-[90rem] px-5 pb-28 pt-28 sm:px-8 lg:pt-36">
      <h1 className="display max-w-[16ch] text-[clamp(2.5rem,6vw,5.5rem)] text-petroleo">Vamos conversar sobre o seu próximo endereço.</h1>
      <p className="mt-6 max-w-xl text-lg text-grafite-600">
        Escolha o canal que preferir. Se ainda está no começo da busca, o Assistente PruMar ajuda a organizar o que você procura antes de falar com um corretor.
      </p>
      <Botao variante="secundario" className="mt-6" onClick={abrirAssistente}>
        Abrir Assistente PruMar
      </Botao>
      <ul className="mt-16 grid gap-px overflow-hidden rounded-[3px] bg-linha md:grid-cols-3">
        {canais.map(({ icone: I, titulo, texto, acao }) => (
          <li key={titulo} className="flex flex-col bg-branco p-8">
            <I className="h-6 w-6 text-mare" strokeWidth={1.5} aria-hidden="true" />
            <h2 className="mt-5 font-serif text-2xl text-petroleo">{titulo}</h2>
            <p className="mt-1 flex-1 text-grafite-600">{texto}</p>
            <div className="mt-6">{acao}</div>
          </li>
        ))}
      </ul>
      <p className="mt-8 text-sm text-grafite-600">
        {prumar.nome}, {prumar.creci}.
      </p>
    </div>
  )
}
