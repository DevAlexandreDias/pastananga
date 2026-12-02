import { useId, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, MessageCircle, X } from 'lucide-react'
import type { Imovel, Lead, Modalidade, Turno } from '../../data/types'
import { useApp } from '../../store/AppStore'
import { descreverFaixa, faixas } from '../../lib/catalogo'
import { bairroLabel, modalidadeLabel, turnoLabel } from '../../lib/labels'
import { dataPorExtenso, isoHoje, mascaraTelefone, precoImovel } from '../../lib/format'
import { DIAS_MAX, validarData, validarEmail, validarNome, validarObservacoes, validarWhatsApp } from '../../lib/validation'
import { linkWhatsApp, mensagemVisita } from '../../lib/whatsapp'
import { Img } from '../ui/Img'
import { Botao, BotaoExterno } from '../ui/Botao'

type Campo = 'nome' | 'whatsapp' | 'email' | 'data' | 'observacoes'
const etapas = ['Interesse', 'Preferência', 'Confirmação']

/** Próximos dias úteis e sábados, como atalhos para a data preferida. */
function proximosDias(n = 6) {
  const dias: string[] = []
  for (let d = 1; dias.length < n && d <= 14; d++) {
    const iso = isoHoje(d)
    if (new Date(iso + 'T12:00').getDay() !== 0) dias.push(iso)
  }
  return dias
}

export function Agendamento({ imovel: i, aoFechar, origem = 'site' }: { imovel: Imovel; aoFechar: () => void; origem?: Lead['origem'] }) {
  const id = useId()
  const { criarSolicitacao } = useApp()
  const [etapa, setEtapa] = useState(0)
  const [enviado, setEnviado] = useState<Lead | null>(null)
  const [d, setD] = useState({
    nome: '',
    whatsapp: '',
    email: '',
    faixa: i.preco == null ? 'Prefiro conversar com o corretor' : descreverFaixa(i),
    data: '',
    turno: 'manha' as Turno,
    modalidade: 'presencial' as Modalidade,
    observacoes: '',
  })
  const [erros, setErros] = useState<Partial<Record<Campo, string>>>({})
  const [tocado, setTocado] = useState<Partial<Record<Campo, boolean>>>({})
  const corpo = useRef<HTMLDivElement>(null)
  const dias = useMemo(() => proximosDias(), [])
  const opcoesFaixa = [...faixas.filter((f) => f.finalidade === i.finalidade).map((f) => f.label), 'Prefiro conversar com o corretor']

  const validadores: Record<Campo, (v: string) => string | undefined> = {
    nome: validarNome,
    whatsapp: validarWhatsApp,
    email: validarEmail,
    data: validarData,
    observacoes: validarObservacoes,
  }
  const validar = (c: Campo, v = d[c]) => {
    const e = validadores[c](v)
    setErros((x) => ({ ...x, [c]: e }))
    return e
  }
  const set = (c: keyof typeof d, v: string) => {
    setD((x) => ({ ...x, [c]: v }))
    if (c in validadores && tocado[c as Campo]) validar(c as Campo, v)
  }
  const sair = (c: Campo) => {
    setTocado((t) => ({ ...t, [c]: true }))
    validar(c)
  }

  const campos: Campo[][] = [['nome', 'whatsapp', 'email'], ['data', 'observacoes'], []]
  const avancar = () => {
    const invalidos = campos[etapa].filter((c) => validar(c))
    setTocado((t) => ({ ...t, ...Object.fromEntries(campos[etapa].map((c) => [c, true])) }))
    if (invalidos.length) {
      document.getElementById(`${id}-${invalidos[0]}`)?.focus()
      return
    }
    setEtapa((e) => e + 1)
    requestAnimationFrame(() => corpo.current?.querySelector<HTMLElement>('h3')?.focus())
  }

  const enviar = () => {
    const lead = criarSolicitacao({
      nome: d.nome.trim(),
      whatsapp: d.whatsapp,
      email: d.email.trim() || undefined,
      imovelCodigo: i.codigo,
      faixaInvestimento: d.faixa,
      dataPreferida: d.data,
      turno: d.turno,
      modalidade: d.modalidade,
      observacoes: d.observacoes.trim() || undefined,
      origem,
    })
    setEnviado(lead)
  }

  const mensagem = mensagemVisita({
    nome: d.nome,
    imovelNome: i.nome,
    codigo: i.codigo,
    bairro: i.bairro,
    faixa: d.faixa,
    turno: d.turno,
    data: d.data || isoHoje(1),
    modalidade: d.modalidade,
    observacoes: d.observacoes,
  })

  const props = (c: Campo) => ({
    id: `${id}-${c}`,
    'aria-invalid': erros[c] ? true : undefined,
    'aria-describedby': erros[c] ? `${id}-${c}-erro` : undefined,
    onBlur: () => sair(c),
  })

  return (
    <div className="flex h-full max-h-[100dvh] w-full flex-col bg-branco sm:max-h-[calc(100dvh-3rem)] sm:rounded-md">
      <header className="flex items-start justify-between gap-4 border-b border-linha px-5 py-4 sm:px-8">
        <div>
          <h2 className="font-serif text-[1.75rem] leading-tight text-petroleo">{enviado ? 'Pedido de visita registrado' : 'Gostou? Vamos conhecer pessoalmente.'}</h2>
          {!enviado && (
            <ol className="mt-3 flex gap-4 text-sm" aria-label="Etapas">
              {etapas.map((e, n) => (
                <li key={e} aria-current={n === etapa ? 'step' : undefined} className={`flex items-center gap-1.5 ${n === etapa ? 'text-petroleo' : 'text-grafite-600'}`}>
                  <span className={`grid h-6 w-6 place-items-center rounded-full text-xs ${n < etapa ? 'bg-mare text-branco' : n === etapa ? 'border border-petroleo' : 'border border-linha'}`}>
                    {n < etapa ? <Check className="h-3.5 w-3.5" /> : n + 1}
                  </span>
                  <span className={n === etapa ? '' : 'hidden sm:inline'}>{e}</span>
                </li>
              ))}
            </ol>
          )}
        </div>
        <button type="button" onClick={aoFechar} className="grid h-11 w-11 shrink-0 place-items-center rounded-full hover:bg-areia" aria-label="Fechar">
          <X className="h-5 w-5" />
        </button>
      </header>

      <div ref={corpo} className="flex-1 overflow-y-auto px-5 py-6 sm:px-8">
        <ResumoImovel imovel={i} />
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={enviado ? 'ok' : etapa} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.25 }} className="mt-6">
            {enviado ? (
              <Sucesso lead={enviado} mensagem={mensagem} />
            ) : etapa === 0 ? (
              <div className="space-y-5">
                <h3 tabIndex={-1} className="font-serif text-xl text-petroleo outline-none">
                  Seus dados de contato
                </h3>
                <CampoForm rotulo="Nome" erro={erros.nome} id={`${id}-nome`}>
                  <input {...props('nome')} className="campo" autoComplete="name" autoFocus maxLength={80} value={d.nome} onChange={(e) => set('nome', e.target.value)} />
                </CampoForm>
                <CampoForm rotulo="WhatsApp" dica="Com DDD. É por ele que o corretor vai confirmar a visita." erro={erros.whatsapp} id={`${id}-whatsapp`}>
                  <input
                    {...props('whatsapp')}
                    className="campo"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel-national"
                    placeholder="(83) 99999-9999"
                    value={d.whatsapp}
                    onChange={(e) => set('whatsapp', mascaraTelefone(e.target.value))}
                  />
                </CampoForm>
                <CampoForm rotulo="E-mail (opcional)" erro={erros.email} id={`${id}-email`}>
                  <input {...props('email')} className="campo" type="email" autoComplete="email" maxLength={120} value={d.email} onChange={(e) => set('email', e.target.value)} />
                </CampoForm>
                <CampoForm rotulo="Sua faixa de investimento" id={`${id}-faixa`} dica={`Valor anunciado: ${precoImovel(i)}`}>
                  <select id={`${id}-faixa`} className="campo" value={d.faixa} onChange={(e) => set('faixa', e.target.value)}>
                    {opcoesFaixa.map((o) => (
                      <option key={o}>{o}</option>
                    ))}
                  </select>
                </CampoForm>
              </div>
            ) : etapa === 1 ? (
              <div className="space-y-6">
                <h3 tabIndex={-1} className="font-serif text-xl text-petroleo outline-none">
                  Quando prefere visitar?
                </h3>
                <fieldset aria-describedby={erros.data ? `${id}-data-erro` : undefined}>
                  <legend className="text-sm font-medium">Dia preferido</legend>
                  <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-6">
                    {dias.map((dia) => {
                      const dt = new Date(dia + 'T12:00')
                      const sel = d.data === dia
                      return (
                        <button
                          key={dia}
                          type="button"
                          aria-pressed={sel}
                          onClick={() => {
                            set('data', dia)
                            setTocado((t) => ({ ...t, data: true }))
                            setErros((x) => ({ ...x, data: undefined }))
                          }}
                          className={`flex min-h-16 flex-col items-center justify-center rounded-[3px] border text-sm ${sel ? 'border-mare bg-mare text-branco' : 'border-linha hover:border-petroleo/60'}`}
                        >
                          <span className="text-xs capitalize opacity-80">{dt.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '')}</span>
                          <span className="text-lg tabular-nums">{dt.getDate()}</span>
                          <span className="sr-only">{dataPorExtenso(dia)}</span>
                        </button>
                      )
                    })}
                  </div>
                  <label htmlFor={`${id}-data`} className="mt-3 block text-sm text-grafite-600">
                    Ou escolha outra data
                  </label>
                  <input
                    {...props('data')}
                    type="date"
                    className="campo mt-1 sm:max-w-xs"
                    min={isoHoje(1)}
                    max={isoHoje(DIAS_MAX)}
                    value={d.data}
                    onChange={(e) => set('data', e.target.value)}
                  />
                  {erros.data && (
                    <p id={`${id}-data-erro`} className="mt-1.5 text-sm text-erro" role="alert">
                      {erros.data}
                    </p>
                  )}
                </fieldset>
                <Opcoes rotulo="Turno" nome={`${id}-turno`} valor={d.turno} opcoes={(['manha', 'tarde'] as Turno[]).map((t) => [t, turnoLabel[t]])} aoMudar={(v) => set('turno', v)} />
                <Opcoes
                  rotulo="Modalidade"
                  nome={`${id}-mod`}
                  valor={d.modalidade}
                  opcoes={(['presencial', 'remoto'] as Modalidade[]).map((m) => [m, modalidadeLabel[m]])}
                  aoMudar={(v) => set('modalidade', v)}
                />
                <CampoForm rotulo="Observações (opcional)" erro={erros.observacoes} id={`${id}-observacoes`} dica={`${d.observacoes.length}/500 caracteres`}>
                  <textarea
                    {...props('observacoes')}
                    rows={3}
                    maxLength={500}
                    className="campo"
                    placeholder="Ex.: prefiro depois das 15h, vou com minha família"
                    value={d.observacoes}
                    onChange={(e) => set('observacoes', e.target.value)}
                  />
                </CampoForm>
              </div>
            ) : (
              <Confirmacao d={d} />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-linha px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-8">
        {enviado ? (
          <>
            <Botao variante="texto" onClick={aoFechar}>
              Voltar ao imóvel
            </Botao>
            <BotaoExterno href={linkWhatsApp(mensagem)} tamanho="lg">
              <MessageCircle className="h-5 w-5" /> Enviar pelo WhatsApp
            </BotaoExterno>
          </>
        ) : (
          <>
            {etapa > 0 ? (
              <Botao variante="texto" onClick={() => setEtapa((e) => e - 1)}>
                Voltar
              </Botao>
            ) : (
              <span />
            )}
            {etapa < 2 ? (
              <Botao tamanho="lg" onClick={avancar}>
                Continuar
              </Botao>
            ) : (
              <Botao tamanho="lg" onClick={enviar}>
                Solicitar minha visita
              </Botao>
            )}
          </>
        )}
      </footer>
    </div>
  )
}

function ResumoImovel({ imovel: i }: { imovel: Imovel }) {
  return (
    <div className="flex gap-4 rounded-[3px] bg-areia-50 p-3">
      <Img foto={i.fotos[0]} decorativa sizes="96px" larguraMax={480} className="h-20 w-24 shrink-0 rounded-[2px]" />
      <dl className="grid min-w-0 grid-cols-[auto_1fr] gap-x-3 text-sm">
        <dt className="sr-only">Imóvel</dt>
        <dd className="col-span-2 truncate font-serif text-lg leading-tight text-petroleo">{i.nome}</dd>
        <dt className="text-grafite-600">Código</dt>
        <dd>{i.codigo}</dd>
        <dt className="text-grafite-600">Bairro</dt>
        <dd>{bairroLabel[i.bairro]}</dd>
        <dt className="text-grafite-600">Valor</dt>
        <dd>{precoImovel(i)}</dd>
      </dl>
    </div>
  )
}

function CampoForm({ rotulo, id, erro, dica, children }: { rotulo: string; id: string; erro?: string; dica?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium">
        {rotulo}
      </label>
      <div className="mt-1.5">{children}</div>
      {erro ? (
        <p id={`${id}-erro`} className="mt-1.5 text-sm text-erro" role="alert">
          {erro}
        </p>
      ) : (
        dica && <p className="mt-1.5 text-xs text-grafite-600">{dica}</p>
      )}
    </div>
  )
}

function Opcoes<T extends string>({ rotulo, nome, valor, opcoes, aoMudar }: { rotulo: string; nome: string; valor: T; opcoes: [T, string][]; aoMudar: (v: T) => void }) {
  return (
    <fieldset>
      <legend className="text-sm font-medium">{rotulo}</legend>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        {opcoes.map(([v, l]) => (
          <label key={v} className="relative cursor-pointer">
            <input type="radio" name={nome} value={v} checked={valor === v} onChange={() => aoMudar(v)} className="peer sr-only" />
            <span className="flex min-h-12 items-center gap-3 rounded-[3px] border border-linha px-4 peer-checked:border-mare peer-checked:bg-mare-100/60 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-mare">
              <span className="grid h-4 w-4 place-items-center rounded-full border border-grafite-600/60">
                {valor === v && <span className="h-2 w-2 rounded-full bg-mare" />}
              </span>
              {l}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

function Confirmacao({ d }: { d: { nome: string; whatsapp: string; email: string; faixa: string; data: string; turno: Turno; modalidade: Modalidade; observacoes: string } }) {
  const linhas: [string, string][] = [
    ['Nome', d.nome],
    ['WhatsApp', d.whatsapp],
    ...(d.email ? ([['E-mail', d.email]] as [string, string][]) : []),
    ['Faixa de investimento', d.faixa],
    ['Dia preferido', d.data ? dataPorExtenso(d.data) : ''],
    ['Turno', turnoLabel[d.turno]],
    ['Modalidade', modalidadeLabel[d.modalidade]],
    ...(d.observacoes ? ([['Observações', d.observacoes]] as [string, string][]) : []),
  ]
  return (
    <div>
      <h3 tabIndex={-1} className="font-serif text-xl text-petroleo outline-none">
        Confira antes de solicitar
      </h3>
      <dl className="mt-4 divide-y divide-linha rounded-[3px] border border-linha">
        {linhas.map(([k, v]) => (
          <div key={k} className="grid gap-1 px-4 py-3 sm:grid-cols-[11rem_1fr]">
            <dt className="text-sm text-grafite-600">{k}</dt>
            <dd className="break-words">{v}</dd>
          </div>
        ))}
      </dl>
      <EstadosVisita atual="solicitada" />
      <p className="mt-4 text-xs leading-relaxed text-grafite-600">
        A visita fica com status Solicitada até um corretor confirmar dia e horário com você. Seus dados serão usados apenas para tratar desta visita, conforme a
        LGPD.
      </p>
    </div>
  )
}

export function EstadosVisita({ atual }: { atual: 'solicitada' | 'confirmada' | 'realizada' }) {
  const lista = [
    ['solicitada', 'Solicitada', 'Você enviou o pedido'],
    ['confirmada', 'Confirmada', 'O corretor confirma dia e hora'],
    ['realizada', 'Realizada', 'Visita feita'],
  ] as const
  const idx = lista.findIndex(([k]) => k === atual)
  return (
    <ol className="mt-5 grid grid-cols-3 gap-2" aria-label="Situação da visita">
      {lista.map(([k, rotulo, apoio], n) => (
        <li key={k} aria-current={n === idx ? 'step' : undefined} className={`border-t-2 pt-2 ${n <= idx ? 'border-mare' : 'border-linha'}`}>
          <p className={`text-sm font-medium ${n === idx ? 'text-mare' : n < idx ? 'text-petroleo' : 'text-grafite-600'}`}>{rotulo}</p>
          <p className="text-xs text-grafite-600">{apoio}</p>
        </li>
      ))}
    </ol>
  )
}

function Sucesso({ lead, mensagem }: { lead: Lead; mensagem: string }) {
  return (
    <div>
      <p className="inline-flex items-center gap-2 rounded-full bg-mare-100 px-3 py-1 text-sm text-petroleo">
        <span className="h-2 w-2 rounded-full bg-mare" aria-hidden="true" /> Status: Solicitada
      </p>
      <h3 tabIndex={-1} className="mt-4 font-serif text-xl text-petroleo outline-none">
        Agora é com a gente, {lead.nome.split(' ')[0]}.
      </h3>
      <p className="mt-2 text-grafite-600">
        Um corretor da PruMar vai confirmar a visita pelo WhatsApp informado. Até lá, ela não está confirmada. Para agilizar, envie o pedido pelo WhatsApp com a
        mensagem abaixo, já preenchida.
      </p>
      <EstadosVisita atual="solicitada" />
      <figure className="mt-6">
        <figcaption className="text-sm font-medium">Mensagem que será enviada</figcaption>
        <blockquote className="mt-2 whitespace-pre-line rounded-[3px] border-l-2 border-mare bg-areia-50 px-4 py-3 text-[0.9375rem] leading-relaxed">{mensagem}</blockquote>
      </figure>
      <p className="mt-6 rounded-[3px] border border-dashed border-champagne px-4 py-3 text-sm text-grafite-600">
        Demonstração KODEX: este pedido já aparece no{' '}
        <Link to={`/painel?destaque=${lead.id}`} className="text-mare underline underline-offset-4">
          painel dos corretores
        </Link>
        . Ele fica só na memória deste navegador e some ao recarregar a página.
      </p>
    </div>
  )
}
