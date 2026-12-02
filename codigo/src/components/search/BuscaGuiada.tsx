import { useId, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, Check, RotateCcw } from 'lucide-react'
import { imoveis } from '../../data/properties'
import type { BairroSlug, TipoImovel } from '../../data/types'
import { combinar, indispensavelLabel, objetivoLabel, type Indispensavel, type Objetivo, type RespostasGuiadas } from '../../lib/guided'
import { escreverFiltros, faixas, faixaPorId, filtrosVazios } from '../../lib/catalogo'
import { bairroLabel, tipoLabel } from '../../lib/labels'
import { precoImovel } from '../../lib/format'
import { linkWhatsApp, mensagemAtendimento } from '../../lib/whatsapp'
import { Img } from '../ui/Img'
import { Botao, BotaoExterno, BotaoLink } from '../ui/Botao'

interface Opcao<T> {
  valor: T
  rotulo: string
  apoio?: string
}

const objetivos: Opcao<Objetivo>[] = [
  { valor: 'morar', rotulo: 'Morar', apoio: 'Comprar um imóvel para viver' },
  { valor: 'investir', rotulo: 'Investir', apoio: 'Comprar para renda ou patrimônio' },
  { valor: 'alugar', rotulo: 'Alugar', apoio: 'Locação residencial ou comercial' },
]
const tipos: Opcao<TipoImovel | 'qualquer'>[] = [
  ...(['apartamento', 'casa', 'studio', 'cobertura', 'comercial'] as TipoImovel[]).map((t) => ({ valor: t, rotulo: tipoLabel[t] })),
  { valor: 'qualquer', rotulo: 'Estou aberto a opções' },
]
const regioes: Opcao<BairroSlug | 'indeciso'>[] = [
  ...(['tambau', 'cabo-branco', 'manaira', 'bessa', 'altiplano'] as BairroSlug[]).map((b) => ({ valor: b, rotulo: bairroLabel[b] })),
  { valor: 'indeciso', rotulo: 'Ainda não decidi' },
]
const essenciais = Object.keys(indispensavelLabel) as Indispensavel[]

const perguntas = [
  'Qual é seu objetivo?',
  'Qual estilo de imóvel procura?',
  'Qual região prefere?',
  'Qual sua faixa de investimento?',
  'O que é indispensável?',
]

export function BuscaGuiada() {
  const id = useId()
  const [etapa, setEtapa] = useState(0)
  const [dir, setDir] = useState(1)
  const [r, setR] = useState<RespostasGuiadas>({ indispensaveis: [] })
  const interagiu = useRef(false)
  const fim = etapa === perguntas.length
  // foco no título da nova etapa (callback ref roda quando a etapa monta)
  const focar = (el: HTMLHeadingElement | null) => {
    if (el && interagiu.current) el.focus({ preventScroll: true })
  }

  const ir = (n: number) => {
    interagiu.current = true
    setDir(n > etapa ? 1 : -1)
    setEtapa(n)
  }
  const escolher = (p: Partial<RespostasGuiadas>) => {
    setR((x) => ({ ...x, ...p }))
    ir(etapa + 1)
  }

  const opcoesFaixa: Opcao<string>[] = [
    ...faixas.filter((f) => f.finalidade === (r.objetivo === 'alugar' ? 'aluguel' : 'venda')).map((f) => ({ valor: f.id, rotulo: f.label })),
    { valor: '', rotulo: 'Prefiro não definir agora' },
  ]

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="lg:col-span-4">
        <p className="text-sm text-grafite-600">
          {fim ? 'Sua seleção' : `Etapa ${etapa + 1} de ${perguntas.length}`}
        </p>
        <div className="mt-2 flex gap-1.5" aria-hidden="true">
          {perguntas.map((_, n) => (
            <span key={n} className={`h-[3px] flex-1 rounded-full transition-colors duration-500 ${n < etapa || fim ? 'bg-mare' : n === etapa ? 'bg-champagne' : 'bg-linha'}`} />
          ))}
        </div>
        <ResumoRespostas r={r} etapa={etapa} irPara={ir} />
        <p className="mt-6 text-xs leading-relaxed text-grafite-600">
          A seleção usa apenas os critérios que você escolher, sem inteligência artificial. Você pode ajustar qualquer resposta.
        </p>
      </div>

      <div className="min-h-[22rem] lg:col-span-8" aria-live="polite">
        <AnimatePresence mode="wait" custom={dir} initial={false}>
          <motion.div
            key={etapa}
            custom={dir}
            initial={{ opacity: 0, x: dir * 28 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: dir * -28 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          >
            {!fim && (
              <h3 ref={focar} tabIndex={-1} id={`${id}-p`} className="text-[clamp(1.75rem,3vw,2.5rem)] text-petroleo outline-none">
                {perguntas[etapa]}
              </h3>
            )}
            {etapa === 0 && (
              <Grade rotulo={`${id}-p`} opcoes={objetivos} atual={r.objetivo} aoEscolher={(v) => escolher({ objetivo: v, faixa: undefined })} />
            )}
            {etapa === 1 && <Grade rotulo={`${id}-p`} opcoes={tipos} atual={r.tipo} aoEscolher={(v) => escolher({ tipo: v })} />}
            {etapa === 2 && <Grade rotulo={`${id}-p`} opcoes={regioes} atual={r.regiao} aoEscolher={(v) => escolher({ regiao: v })} />}
            {etapa === 3 && (
              <Grade rotulo={`${id}-p`} opcoes={opcoesFaixa} atual={r.faixa} aoEscolher={(v) => escolher({ faixa: v || undefined })} />
            )}
            {etapa === 4 && (
              <div>
                <p className="mt-2 text-grafite-600">Marque quantos quiser, ou nenhum.</p>
                <ul className="mt-6 grid gap-3 sm:grid-cols-2" role="group" aria-labelledby={`${id}-p`}>
                  {essenciais.map((x) => {
                    const sel = r.indispensaveis.includes(x)
                    return (
                      <li key={x}>
                        <button
                          type="button"
                          aria-pressed={sel}
                          onClick={() =>
                            setR((v) => ({ ...v, indispensaveis: sel ? v.indispensaveis.filter((y) => y !== x) : [...v.indispensaveis, x] }))
                          }
                          className={`flex min-h-14 w-full items-center gap-3 rounded-[3px] border px-4 text-left transition-colors ${
                            sel ? 'border-mare bg-mare-100/60 text-petroleo' : 'border-linha bg-white hover:border-champagne'
                          }`}
                        >
                          <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-[3px] border ${sel ? 'border-mare bg-mare text-branco' : 'border-grafite-600/50'}`}>
                            {sel && <Check className="h-3.5 w-3.5" strokeWidth={2.5} />}
                          </span>
                          {indispensavelLabel[x]}
                        </button>
                      </li>
                    )
                  })}
                </ul>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Botao tamanho="lg" onClick={() => ir(5)}>
                    Ver minha seleção
                  </Botao>
                </div>
              </div>
            )}
            {fim && <Resultados r={r} focar={focar} recomecar={() => { setR({ indispensaveis: [] }); ir(0) }} />}
            {etapa > 0 && !fim && (
              <button type="button" onClick={() => ir(etapa - 1)} className="mt-6 inline-flex min-h-11 items-center gap-2 text-sm text-grafite-600 hover:text-petroleo">
                <ArrowLeft className="h-4 w-4" /> Voltar
              </button>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}

function Grade<T extends string>({ opcoes, atual, aoEscolher, rotulo }: { opcoes: Opcao<T>[]; atual?: T; aoEscolher: (v: T) => void; rotulo: string }) {
  return (
    <ul className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3" role="group" aria-labelledby={rotulo}>
      {opcoes.map((o) => {
        const sel = atual === o.valor
        return (
          <li key={o.valor || 'vazio'}>
            <button
              type="button"
              aria-pressed={sel}
              onClick={() => aoEscolher(o.valor)}
              className={`group flex min-h-16 w-full flex-col justify-center rounded-[3px] border px-4 py-3 text-left transition-[border-color,background-color] duration-200 ${
                sel ? 'border-mare bg-mare-100/60' : 'border-linha bg-white hover:border-petroleo/60'
              }`}
            >
              <span className="text-[1.0625rem] text-petroleo">{o.rotulo}</span>
              {o.apoio && <span className="mt-0.5 text-sm text-grafite-600">{o.apoio}</span>}
            </button>
          </li>
        )
      })}
    </ul>
  )
}

function ResumoRespostas({ r, etapa, irPara }: { r: RespostasGuiadas; etapa: number; irPara: (n: number) => void }) {
  const itens = [
    r.objetivo && objetivoLabel[r.objetivo],
    r.tipo && (r.tipo === 'qualquer' ? 'Qualquer tipo' : tipoLabel[r.tipo]),
    r.regiao && (r.regiao === 'indeciso' ? 'Qualquer região' : bairroLabel[r.regiao]),
    etapa > 3 ? faixaPorId(r.faixa)?.label ?? 'Valor livre' : undefined,
    etapa > 4 ? (r.indispensaveis.length ? r.indispensaveis.map((x) => indispensavelLabel[x]).join(', ') : 'Sem exigências') : undefined,
  ]
  if (!itens.some(Boolean)) return null
  return (
    <ol className="mt-6 space-y-1 text-sm">
      {itens.map((t, n) =>
        t ? (
          <li key={n}>
            <button type="button" onClick={() => irPara(n)} className="text-left text-grafite hover:text-mare">
              <span className="text-grafite-600">{perguntas[n].replace('?', '')}: </span>
              <span className="underline decoration-linha underline-offset-4">{t}</span>
            </button>
          </li>
        ) : null,
      )}
    </ol>
  )
}

function Resultados({ r, recomecar, focar }: { r: RespostasGuiadas; recomecar: () => void; focar: (el: HTMLHeadingElement | null) => void }) {
  const { exatos, proximos } = useMemo(() => combinar(imoveis, r), [r])
  const lista = exatos.length ? exatos : proximos
  const filtros = escreverFiltros({
    ...filtrosVazios(),
    finalidade: r.objetivo === 'alugar' ? 'aluguel' : r.objetivo ? 'venda' : undefined,
    tipos: r.tipo && r.tipo !== 'qualquer' ? [r.tipo] : [],
    bairros: r.regiao && r.regiao !== 'indeciso' ? [r.regiao] : [],
    faixa: r.faixa,
  })
  const resumo = [
    r.objetivo && `objetivo: ${objetivoLabel[r.objetivo].toLowerCase()}`,
    r.tipo && r.tipo !== 'qualquer' && tipoLabel[r.tipo].toLowerCase(),
    r.regiao && r.regiao !== 'indeciso' && bairroLabel[r.regiao],
    faixaPorId(r.faixa)?.label,
    ...r.indispensaveis.map((x) => indispensavelLabel[x].toLowerCase()),
  ]
    .filter(Boolean)
    .join(', ')

  return (
    <div>
      <h3 ref={focar} className="text-[clamp(1.75rem,3vw,2.5rem)] text-petroleo outline-none" tabIndex={-1}>
        {exatos.length
          ? `${exatos.length} ${exatos.length === 1 ? 'imóvel combina' : 'imóveis combinam'} com você`
          : proximos.length
            ? 'Nada atende a tudo, mas estes chegam perto'
            : 'Ainda não temos um imóvel com esse perfil no site'}
      </h3>
      {lista.length === 0 && (
        <p className="mt-3 max-w-prose text-grafite-600">
          Um corretor da PruMar pode procurar opções que ainda não estão no catálogo. Envie seus critérios pelo WhatsApp ou refaça a busca com menos exigências.
        </p>
      )}
      <ul className="mt-6 grid gap-4">
        {lista.slice(0, 4).map(({ imovel: i, atende, naoAtende }) => (
          <li key={i.codigo} className="group relative grid grid-cols-[6.5rem_1fr] gap-4 rounded-[3px] border border-linha bg-white p-3 sm:grid-cols-[9rem_1fr]">
            <div className="relative aspect-square overflow-hidden rounded-[2px] sm:aspect-[4/3]">
              <Img foto={i.fotos[0]} decorativa sizes="160px" larguraMax={768} className="absolute inset-0 h-full w-full transition-transform duration-700 group-hover:scale-105" />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-grafite-600">
                {bairroLabel[i.bairro]}, {i.codigo}
              </p>
              <Link to={`/imovel/${i.codigo}`} className="mt-0.5 block font-serif text-xl text-petroleo after:absolute after:inset-0">
                {i.nome}
              </Link>
              <p className="text-sm">{precoImovel(i)}</p>
              {atende.length > 0 && (
                <p className="mt-2 text-xs text-sucesso">
                  <Check className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />
                  Atende: {atende.join(', ')}
                </p>
              )}
              {naoAtende.length > 0 && <p className="mt-1 text-xs text-aviso">Não atende: {naoAtende.join(', ')}</p>}
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-6 flex flex-wrap gap-3">
        <BotaoLink to={`/imoveis?${filtros.toString()}`} variante="primario">
          Ver no catálogo
        </BotaoLink>
        <BotaoExterno href={linkWhatsApp(mensagemAtendimento(resumo ? `Procuro: ${resumo}.` : undefined))} variante="secundario">
          Falar com um corretor
        </BotaoExterno>
        <Botao variante="texto" onClick={recomecar}>
          <RotateCcw className="h-4 w-4" /> Refazer
        </Botao>
      </div>
    </div>
  )
}
