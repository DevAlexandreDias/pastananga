import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Compass, MessageCircle, Send, X } from 'lucide-react'
import { criarMotorAssistente, resumoContexto, type Contexto, type Opcao } from '../../lib/assistant/engine'
import type { Imovel } from '../../data/types'
import { linkWhatsApp, mensagemAtendimento } from '../../lib/whatsapp'
import { precoImovel } from '../../lib/format'
import { bairroLabel } from '../../lib/labels'
import { Dialogo } from '../ui/Dialogo'
import { Img } from '../ui/Img'
import { useAposHero } from '../../hooks/useAposHero'

interface Mensagem {
  id: number
  autor: 'assistente' | 'visitante'
  texto: string
  opcoes?: Opcao[]
  imoveis?: Imovel[]
}

const motor = criarMotorAssistente()
const boasVindas: Mensagem = {
  id: 0,
  autor: 'assistente',
  texto: 'Olá! Sou o Assistente PruMar. Ajudo você a encontrar imóveis no catálogo e chamo um corretor quando quiser. Você procura um imóvel para morar, investir ou alugar?',
  opcoes: [
    { label: 'Morar', valor: 'objetivo:morar' },
    { label: 'Investir', valor: 'objetivo:investir' },
    { label: 'Alugar', valor: 'objetivo:alugar' },
  ],
}

export function Assistente() {
  const [aberto, setAberto] = useState(false)
  const [msgs, setMsgs] = useState<Mensagem[]>([boasVindas])
  const [ctx, setCtx] = useState<Contexto>({})
  const [texto, setTexto] = useState('')
  const [pensando, setPensando] = useState(false)
  const seq = useRef(1)
  const visivel = useAposHero()
  const fimRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const abrir = () => setAberto(true)
    window.addEventListener('prumar:abrir-assistente', abrir)
    return () => window.removeEventListener('prumar:abrir-assistente', abrir)
  }, [])
  useEffect(() => {
    fimRef.current?.scrollIntoView({ block: 'end', behavior: 'smooth' })
  }, [msgs, pensando])

  async function enviar(entrada: { texto?: string; opcao?: string }, rotulo: string) {
    if (pensando) return
    setMsgs((m) => [...m.map((x) => ({ ...x, opcoes: undefined })), { id: seq.current++, autor: 'visitante', texto: rotulo }])
    setPensando(true)
    const [{ ctx: novo, resposta }] = await Promise.all([motor.responder(entrada, ctx), new Promise((r) => setTimeout(r, 380))])
    setCtx(novo)
    setMsgs((m) => [...m, { id: seq.current++, autor: 'assistente', texto: resposta.texto, opcoes: resposta.opcoes, imoveis: resposta.imoveis }])
    setPensando(false)
  }

  const aoEnviar = (e: FormEvent) => {
    e.preventDefault()
    const t = texto.trim().slice(0, 200)
    if (!t) return
    setTexto('')
    void enviar({ texto: t }, t)
  }

  const linkCorretor = linkWhatsApp(mensagemAtendimento(resumoContexto(ctx) || undefined))

  return (
    <>
      <AnimatePresence>
        {!aberto && visivel && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            onClick={() => setAberto(true)}
            aria-haspopup="dialog"
            className="no-print fixed bottom-[calc(var(--base-flutuante,0px)+var(--base-imovel,0px)+1rem)] lg:bottom-[calc(var(--base-flutuante,0px)+1rem)] right-4 z-30 inline-flex h-12 items-center gap-2 rounded-full bg-petroleo pl-4 pr-5 text-[0.9375rem] text-branco shadow-[0_12px_30px_-12px_rgb(17_38_45/0.7)] transition-[bottom,background-color] duration-300 hover:bg-mare"
          >
            <Compass className="h-5 w-5" strokeWidth={1.6} />
            <span>
              Assistente <span className="hidden sm:inline">PruMar</span>
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      <Dialogo
        aberto={aberto}
        aoFechar={() => setAberto(false)}
        rotulo="Assistente PruMar"
        className="h-[100dvh] w-screen sm:fixed sm:inset-auto sm:bottom-4 sm:right-4 sm:m-0 sm:h-[min(42rem,calc(100dvh-2rem))] sm:w-[25rem]"
      >
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="flex h-full flex-col overflow-hidden bg-branco sm:rounded-md sm:border sm:border-linha sm:shadow-[0_30px_70px_-30px_rgb(17_38_45/0.6)]"
        >
          <header className="on-dark bg-petroleo px-5 pb-4 pt-[max(1rem,env(safe-area-inset-top))] text-branco">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-serif text-2xl leading-tight">Assistente PruMar</h2>
                <p className="mt-1 text-xs text-branco/70">Atendimento guiado por roteiro, sem inteligência artificial.</p>
              </div>
              <button type="button" onClick={() => setAberto(false)} className="grid h-11 w-11 place-items-center rounded-full hover:bg-branco/10" aria-label="Fechar assistente">
                <X className="h-5 w-5" />
              </button>
            </div>
            <a
              href={linkCorretor}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-full bg-branco/10 px-3 text-sm hover:bg-branco/20"
            >
              <MessageCircle className="h-4 w-4" /> Falar com um corretor agora
            </a>
          </header>

          <div role="log" aria-live="polite" aria-label="Conversa" className="flex-1 space-y-4 overflow-y-auto px-4 py-5">
            {msgs.map((m) => (
              <div key={m.id} className={m.autor === 'visitante' ? 'flex justify-end' : ''}>
                <p
                  className={`max-w-[85%] whitespace-pre-line rounded-[14px] px-4 py-2.5 text-[0.9375rem] leading-relaxed ${
                    m.autor === 'visitante' ? 'rounded-br-[4px] bg-petroleo text-branco' : 'rounded-bl-[4px] bg-areia-50 text-grafite'
                  }`}
                >
                  <span className="sr-only">{m.autor === 'visitante' ? 'Você: ' : 'Assistente: '}</span>
                  {m.texto}
                </p>
                {m.imoveis && (
                  <ul className="mt-3 space-y-2">
                    {m.imoveis.map((i) => (
                      <li key={i.codigo} className="grid grid-cols-[4.5rem_1fr] gap-3 rounded-[6px] border border-linha bg-white p-2">
                        <Img foto={i.fotos[0]} decorativa sizes="72px" larguraMax={480} className="aspect-square h-full w-full rounded-[3px]" />
                        <div className="min-w-0">
                          <p className="truncate font-serif text-lg leading-tight text-petroleo">{i.nome}</p>
                          <p className="text-xs text-grafite-600">
                            {bairroLabel[i.bairro]}, {i.codigo}. {precoImovel(i)}
                          </p>
                          <div className="mt-1 flex gap-3 text-sm">
                            <Link to={`/imovel/${i.codigo}`} onClick={() => setAberto(false)} className="text-mare underline underline-offset-2">
                              Conhecer
                            </Link>
                            <Link to={`/imovel/${i.codigo}?agendar=1&origem=assistente`} onClick={() => setAberto(false)} className="text-mare underline underline-offset-2">
                              Agendar visita
                            </Link>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
                {m.opcoes && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {m.opcoes.map((o) => (
                      <button
                        key={o.valor}
                        type="button"
                        onClick={() => void enviar({ opcao: o.valor }, o.label)}
                        className="min-h-10 rounded-full border border-mare/40 px-3.5 text-sm text-mare hover:bg-mare hover:text-branco"
                      >
                        {o.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {pensando && (
              <p className="inline-flex gap-1 rounded-[14px] bg-areia-50 px-4 py-3" aria-label="Assistente digitando">
                {[0, 1, 2].map((n) => (
                  <span key={n} className="h-1.5 w-1.5 animate-pulse rounded-full bg-grafite-600" style={{ animationDelay: `${n * 150}ms` }} />
                ))}
              </p>
            )}
            <div ref={fimRef} />
          </div>

          <form onSubmit={aoEnviar} className="border-t border-linha bg-white p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            <label htmlFor="assistente-texto" className="sr-only">
              Escreva sua mensagem
            </label>
            <div className="flex gap-2">
              <input
                id="assistente-texto"
                value={texto}
                onChange={(e) => setTexto(e.target.value)}
                maxLength={200}
                autoComplete="off"
                placeholder="Ex.: apartamento em Tambaú até 800 mil"
                className="campo min-h-12 flex-1"
              />
              <button type="submit" className="grid h-12 w-12 shrink-0 place-items-center rounded-[3px] bg-mare text-branco hover:bg-mare-700 disabled:opacity-50" disabled={!texto.trim() || pensando} aria-label="Enviar mensagem">
                <Send className="h-5 w-5" strokeWidth={1.6} />
              </button>
            </div>
          </form>
        </motion.div>
      </Dialogo>
    </>
  )
}
