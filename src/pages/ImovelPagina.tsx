import { useEffect, useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Images, MapPin, MessageCircle, PlayCircle, View } from 'lucide-react'
import { imovelPorCodigo, imoveis } from '../data/properties'
import { bairroPorSlug } from '../data/neighborhoods'
import type { Imovel } from '../data/types'
import { bairroLabel, caracteristicaLabel, statusLabel, tipoLabel } from '../lib/labels'
import { area, dataNumerica, moeda, precoImovel } from '../lib/format'
import { linkWhatsApp, mensagemAtendimento } from '../lib/whatsapp'
import { usePagina } from '../hooks/usePagina'
import { Img, Credito } from '../components/ui/Img'
import { Botao, BotaoExterno } from '../components/ui/Botao'
import { Dialogo } from '../components/ui/Dialogo'
import { Galeria } from '../components/gallery/Galeria'
import { Agendamento } from '../components/schedule/Agendamento'
import { BotaoComparar, BotaoFavorito } from '../components/property/Acoes'
import { Medidas } from '../components/property/Medidas'
import { CartaoImovel } from '../components/property/Cartao'
import NaoEncontrada from './NaoEncontrada'

const ease = [0.22, 1, 0.36, 1] as const

export default function ImovelPagina() {
  const { codigo = '' } = useParams()
  const i = imovelPorCodigo(codigo)
  return i ? <Conteudo key={i.codigo} imovel={i} /> : <NaoEncontrada mensagem={`Não encontramos o imóvel com código ${codigo.slice(0, 12).toUpperCase()}.`} />
}

function Conteudo({ imovel: i }: { imovel: Imovel }) {
  const [params, setParams] = useSearchParams()
  const [galeria, setGaleria] = useState<number | null>(null)
  const agendar = params.get('agendar') === '1'
  const origem = params.get('origem') === 'assistente' ? 'assistente' : 'site'
  const bairro = bairroPorSlug[i.bairro]
  usePagina(`${i.nome}, ${bairro.nome}`, { descricao: `${tipoLabel[i.tipo]} em ${bairro.nome}, João Pessoa. ${i.resumo} (imóvel ilustrativo)` })

  const abrirAgenda = (v: boolean) => {
    const p = new URLSearchParams(params)
    if (v) p.set('agendar', '1')
    else {
      p.delete('agendar')
      p.delete('origem')
    }
    setParams(p, { replace: true, preventScrollReset: true })
  }

  const similares = useMemo(
    () =>
      imoveis
        .filter((x) => x.codigo !== i.codigo && x.finalidade === i.finalidade && (x.bairro === i.bairro || x.tipo === i.tipo))
        .slice(0, 3),
    [i],
  )

  // barra fixa no celular: reserva espaço para os botões flutuantes
  useEffect(() => {
    document.documentElement.style.setProperty('--base-imovel', '4.75rem')
    return () => {
      document.documentElement.style.removeProperty('--base-imovel')
    }
  }, [])

  const ficha: [string, string][] = [
    ['Tipo', tipoLabel[i.tipo]],
    ['Finalidade', i.finalidade === 'venda' ? 'Venda' : 'Locação'],
    ['Área privativa', area(i.area)],
    ['Quartos', String(i.quartos)],
    ['Suítes', String(i.suites)],
    ['Banheiros', String(i.banheiros)],
    ['Vagas', String(i.vagas)],
    ['Situação', statusLabel[i.status]],
    ['Condomínio', i.condominio ? `${moeda(i.condominio)}/mês` : 'A confirmar'],
    ['IPTU', i.iptu ? `${moeda(i.iptu)}/ano` : 'A confirmar'],
    ['Código', i.codigo],
    ['Atualizado em', dataNumerica(i.atualizadoEm)],
  ]

  return (
    <article>
      {/* 6.1 Galeria imersiva */}
      <section aria-label="Galeria" className="on-dark relative isolate flex h-[88svh] min-h-[34rem] items-end overflow-hidden bg-petroleo-900 text-branco">
        <motion.div className="absolute inset-0 -z-10" initial={{ scale: 1.08, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 1.6, ease }}>
          <Img foto={i.fotos[0]} prioridade sizes="100vw" className="h-full w-full" />
        </motion.div>
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-petroleo-900/90 via-petroleo-900/25 to-petroleo-900/40" />
        <div className="mx-auto w-full max-w-[90rem] px-5 pb-10 sm:px-8 lg:pb-14">
          <nav aria-label="Você está em" className="text-sm text-branco/75">
            <Link to="/" className="inline-block py-1 hover:text-branco">
              Início
            </Link>{' '}
            /{' '}
            <Link to="/imoveis" className="inline-block py-1 hover:text-branco">
              Imóveis
            </Link>{' '}
            / <span aria-current="page">{i.codigo}</span>
          </nav>
          <div className="mt-5 flex flex-wrap gap-2 text-xs">
            <span className="rounded-full bg-branco px-3 py-1 text-petroleo">{statusLabel[i.status]}</span>
            <span className="rounded-full border border-branco/40 px-3 py-1">Imóvel ilustrativo</span>
          </div>
          <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.9, ease }} className="display mt-4 max-w-[16ch] text-[clamp(2.75rem,7vw,6.5rem)]">
            {i.nome}
          </motion.h1>
          <div className="mt-6 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <p className="flex items-center gap-2 text-lg text-branco/85">
              <MapPin className="h-5 w-5 text-champagne" aria-hidden="true" />
              {bairro.nome}, João Pessoa
            </p>
            <div className="flex flex-wrap gap-2">
              <Botao variante="contorno-claro" tamanho="sm" onClick={() => setGaleria(0)}>
                <Images className="h-4 w-4" /> Ver as {i.fotos.length} fotos
              </Botao>
              {i.videoUrl && (
                <a href={i.videoUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center gap-2 rounded-[3px] border border-branco/50 px-4 text-sm">
                  <PlayCircle className="h-4 w-4" /> Vídeo
                </a>
              )}
              {i.tourUrl && (
                <a href={i.tourUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center gap-2 rounded-[3px] border border-branco/50 px-4 text-sm">
                  <View className="h-4 w-4" /> Tour virtual
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* miniaturas */}
      <div className="mx-auto max-w-[90rem] px-5 sm:px-8">
        <ul className="sem-barra -mt-px flex gap-2 relative overflow-x-auto py-3" aria-label="Fotos do imóvel">
          {i.fotos.map((f, n) => (
            <li key={f.id + n} className="shrink-0">
              <button type="button" onClick={() => setGaleria(n)} className="group block h-20 w-28 overflow-hidden rounded-[2px] sm:h-24 sm:w-36" aria-label={`Abrir foto ${n + 1}: ${f.alt}`}>
                <Img foto={f} decorativa sizes="144px" larguraMax={480} className="h-full w-full transition-transform duration-500 group-hover:scale-105" />
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="mx-auto grid max-w-[90rem] gap-12 px-5 pb-28 pt-10 sm:px-8 lg:grid-cols-12 lg:pt-16">
        <div className="min-w-0 lg:col-span-7 xl:col-span-8">
          {/* 6.2 Apresentação editorial */}
          <section aria-labelledby="apresentacao">
            <h2 id="apresentacao" className="sr-only">
              Apresentação
            </h2>
            <p className="font-serif text-[clamp(1.5rem,2.6vw,2.125rem)] leading-snug text-petroleo">{i.resumo}</p>
            <Medidas imovel={i} completo className="mt-6 text-base" />
            <div className="mt-8 max-w-[65ch] space-y-4 text-[1.0625rem] leading-relaxed text-grafite">
              {i.descricao.map((p) => (
                <p key={p.slice(0, 20)}>{p}</p>
              ))}
            </div>
            <h3 className="mt-12 font-serif text-2xl text-petroleo">Ficha técnica</h3>
            <dl className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-[3px] bg-linha sm:grid-cols-3">
              {ficha.map(([k, v]) => (
                <div key={k} className="bg-branco p-4">
                  <dt className="text-xs text-grafite-600">{k}</dt>
                  <dd className="mt-1 tabular-nums">{v}</dd>
                </div>
              ))}
            </dl>
            <h3 className="mt-10 font-serif text-2xl text-petroleo">Características</h3>
            <ul className="mt-4 flex flex-wrap gap-2">
              {i.caracteristicas.map((c) => (
                <li key={c} className="rounded-full border border-linha bg-white px-3.5 py-1.5 text-sm">
                  {caracteristicaLabel[c]}
                </li>
              ))}
            </ul>
          </section>

          {/* 6.3 Arquitetura e diferenciais */}
          <section aria-labelledby="diferenciais" className="mt-24">
            <h2 id="diferenciais" className="display text-[clamp(2rem,4vw,3.25rem)] text-petroleo">
              Arquitetura e diferenciais
            </h2>
            <div className="mt-10 grid grid-cols-12 gap-4 sm:gap-6">
              <figure className="col-span-12 sm:col-span-7">
                <button type="button" onClick={() => setGaleria(1 % i.fotos.length)} className="group block w-full overflow-hidden rounded-[2px]" aria-label={`Ampliar foto: ${i.fotos[1 % i.fotos.length].alt}`}>
                  <Img foto={i.fotos[1 % i.fotos.length]} decorativa sizes="(min-width: 1024px) 40vw, 100vw" className="aspect-[4/5] w-full transition-transform duration-700 group-hover:scale-[1.03]" />
                </button>
                <figcaption className="mt-2 text-grafite-600">
                  <Credito foto={i.fotos[1 % i.fotos.length]} />
                </figcaption>
              </figure>
              <div className="col-span-12 flex flex-col justify-end gap-8 sm:col-span-5">
                {i.diferenciais.map((d) => (
                  <div key={d.titulo} className="border-t border-petroleo/20 pt-4">
                    <h3 className="font-serif text-xl text-petroleo">{d.titulo}</h3>
                    <p className="mt-1 text-grafite-600">{d.texto}</p>
                  </div>
                ))}
              </div>
              <figure className="col-span-12 sm:col-span-8 sm:col-start-5 sm:mt-4">
                <button type="button" onClick={() => setGaleria(2 % i.fotos.length)} className="group block w-full overflow-hidden rounded-[2px]" aria-label={`Ampliar foto: ${i.fotos[2 % i.fotos.length].alt}`}>
                  <Img foto={i.fotos[2 % i.fotos.length]} decorativa sizes="(min-width: 1024px) 45vw, 100vw" className="aspect-[16/10] w-full transition-transform duration-700 group-hover:scale-[1.03]" />
                </button>
                <figcaption className="mt-2 text-grafite-600">
                  <Credito foto={i.fotos[2 % i.fotos.length]} />
                </figcaption>
              </figure>
            </div>
          </section>

          {/* 6.4 Localização */}
          <section aria-labelledby="localizacao" className="mt-24">
            <h2 id="localizacao" className="display text-[clamp(2rem,4vw,3.25rem)] text-petroleo">
              Localização
            </h2>
            <div className="mt-8 grid gap-8 md:grid-cols-2">
              <div>
                <h3 className="font-serif text-2xl text-petroleo">{bairro.nome}</h3>
                <p className="mt-2 text-grafite-600">{bairro.descricao}</p>
                <ul className="mt-4 space-y-1.5 text-[0.9375rem]">
                  {bairro.destaques.map((d) => (
                    <li key={d} className="flex gap-2">
                      <span className="mt-2.5 h-px w-4 shrink-0 bg-champagne" aria-hidden="true" />
                      {d}
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-sm text-grafite-600">O endereço exato é informado pelo corretor no atendimento.</p>
              </div>
              <Mapa lat={bairro.coordenadas.lat} lng={bairro.coordenadas.lng} nome={bairro.nome} />
            </div>
          </section>

          {/* 6.5 Perfil de investimento */}
          {i.perfilInvestidor && i.investimento && (
            <section aria-labelledby="investimento" className="mt-24 rounded-[3px] bg-petroleo p-6 text-branco sm:p-10 on-dark">
              <h2 id="investimento" className="font-serif text-[clamp(1.75rem,3vw,2.5rem)]">
                Para investidores
              </h2>
              <p className="mt-3 max-w-prose text-branco/80">
                Este imóvel tem perfil para investimento. Antes de decidir, o corretor apresenta a documentação do empreendimento. Pontos a confirmar:
              </p>
              <ul className="mt-6 space-y-3">
                {i.investimento.observacoes.map((o) => (
                  <li key={o} className="flex gap-3 text-branco/90">
                    <span className="mt-2.5 h-px w-5 shrink-0 bg-champagne" aria-hidden="true" />
                    {o}
                  </li>
                ))}
              </ul>
              <BotaoExterno
                href={linkWhatsApp(mensagemAtendimento(`Sou investidor e gostaria de receber a documentação do imóvel ${i.nome} (${i.codigo}).`))}
                variante="claro"
                className="mt-8"
              >
                Solicitar documentação
              </BotaoExterno>
            </section>
          )}
        </div>

        {/* 6.6 Painel de agendamento */}
        <aside className="hidden lg:col-span-5 lg:block xl:col-span-4" aria-label="Agendar visita">
          <div className="sticky top-24 rounded-[4px] border border-linha bg-white p-7 shadow-[0_30px_60px_-45px_rgb(17_38_45/0.5)]">
            <p className="text-sm text-grafite-600">{i.finalidade === 'aluguel' ? 'Aluguel' : 'Valor'}</p>
            <p className="mt-1 font-serif text-[2rem] leading-tight text-petroleo">{precoImovel(i)}</p>
            <p className="mt-1 text-sm text-grafite-600">
              {i.condominio ? `Condomínio ${moeda(i.condominio)}` : 'Condomínio a confirmar'}
              {i.iptu ? `, IPTU ${moeda(i.iptu)}/ano` : ''}
            </p>
            <hr className="my-6 border-linha" />
            <p className="font-serif text-2xl leading-snug text-petroleo">Gostou? Vamos conhecer pessoalmente.</p>
            <p className="mt-2 text-sm text-grafite-600">Escolha dia e turno. Um corretor confirma com você pelo WhatsApp.</p>
            <Botao tamanho="lg" className="mt-5 w-full" onClick={() => abrirAgenda(true)}>
              Agendar visita
            </Botao>
            <BotaoExterno
              href={linkWhatsApp(mensagemAtendimento(`Tenho interesse no imóvel ${i.nome}, referência ${i.codigo}.`))}
              variante="secundario"
              className="mt-3 w-full"
            >
              <MessageCircle className="h-4 w-4" /> Tirar dúvidas no WhatsApp
            </BotaoExterno>
            <div className="mt-5 flex items-center justify-between border-t border-linha pt-4">
              <BotaoComparar codigo={i.codigo} nome={i.nome} />
              <div className="flex items-center gap-2 text-sm text-grafite-600">
                Favoritar <BotaoFavorito codigo={i.codigo} nome={i.nome} claro={false} />
              </div>
            </div>
            <p className="mt-4 text-xs text-grafite-600">Código {i.codigo}. Imóvel e valores ilustrativos.</p>
          </div>
        </aside>
      </div>

      {similares.length > 0 && (
        <section aria-labelledby="similares" className="border-t border-linha bg-areia-50 py-20">
          <div className="mx-auto max-w-[90rem] px-5 sm:px-8">
            <h2 id="similares" className="display text-[clamp(2rem,4vw,3.25rem)] text-petroleo">
              Você também pode gostar
            </h2>
            <ul className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {similares.map((s) => (
                <li key={s.codigo}>
                  <CartaoImovel imovel={s} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* barra fixa no celular */}
      <div className="no-print fixed inset-x-0 bottom-[var(--base-flutuante,0px)] z-30 border-t border-linha bg-branco/95 px-4 py-3 backdrop-blur lg:hidden" style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}>
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-xs text-grafite-600">
              {i.codigo}, {bairroLabel[i.bairro]}
            </p>
            <p className="truncate font-medium">{precoImovel(i)}</p>
          </div>
          <Botao onClick={() => abrirAgenda(true)}>Agendar visita</Botao>
        </div>
      </div>

      <Galeria fotos={i.fotos} aberto={galeria !== null} inicio={galeria ?? 0} aoFechar={() => setGaleria(null)} titulo={i.nome} />
      <Dialogo aberto={agendar} aoFechar={() => abrirAgenda(false)} rotulo={`Agendar visita: ${i.nome}`} fecharFora={false} className="h-[100dvh] w-screen sm:h-auto sm:w-[min(44rem,calc(100vw-3rem))]">
        <Agendamento imovel={i} origem={origem} aoFechar={() => abrirAgenda(false)} />
      </Dialogo>
    </article>
  )
}

/** Mapa do OpenStreetMap carregado só quando o visitante pede (privacidade e desempenho). */
function Mapa({ lat, lng, nome }: { lat: number; lng: number; nome: string }) {
  const [ativo, setAtivo] = useState(false)
  const d = 0.012
  const bbox = [lng - d, lat - d * 0.7, lng + d, lat + d * 0.7].join(',')
  const src = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik`
  return (
    <div>
      <div className="malha relative aspect-[4/3] overflow-hidden rounded-[3px] border border-linha bg-areia-50">
        {ativo ? (
          <iframe title={`Mapa da região de ${nome}`} src={src} className="h-full w-full" loading="lazy" referrerPolicy="no-referrer" sandbox="allow-scripts allow-same-origin" />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
            <MapPin className="h-7 w-7 text-mare" strokeWidth={1.5} aria-hidden="true" />
            <p className="max-w-xs text-sm text-grafite-600">O mapa é carregado do OpenStreetMap só quando você pedir.</p>
            <Botao variante="secundario" tamanho="sm" onClick={() => setAtivo(true)}>
              Mostrar mapa da região
            </Botao>
          </div>
        )}
      </div>
      <p className="mt-2 text-xs text-grafite-600">
        Região aproximada do bairro {nome}. Mapa: ©{' '}
        <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" className="underline">
          colaboradores do OpenStreetMap
        </a>
        .
      </p>
    </div>
  )
}
