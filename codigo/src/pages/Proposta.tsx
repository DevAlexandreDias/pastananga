import { Link } from 'react-router-dom'
import { Lock } from 'lucide-react'
import { usePagina } from '../hooks/usePagina'
import { kodex } from '../config/site'
import { Jornada } from '../components/proposta/Jornada'
import { Simbolo } from '../components/brand/Logo'
import { abrirAssistente } from '../components/home/Sobre'

const solucoes = [
  {
    titulo: 'Experiência imobiliária premium',
    texto: 'Uma interface moderna, responsiva e visualmente sofisticada, voltada à descoberta de imóveis.',
    valor: 'Melhor apresentação das propriedades e navegação mais intuitiva para diferentes perfis de compradores.',
    ver: { para: '/', rotulo: 'Ver a home' },
  },
  {
    titulo: 'Qualificação de interessados',
    texto: 'Busca guiada por preferências, localização, objetivo e faixa de investimento.',
    valor: 'O corretor recebe informações mais organizadas sobre o que o potencial cliente procura.',
    ver: { para: '/#encontre', rotulo: 'Experimentar a busca guiada' },
  },
  {
    titulo: 'Solicitação de visitas',
    texto: 'Fluxo vinculado diretamente à referência de cada imóvel, com data e turno preferidos.',
    valor: 'Menos necessidade de repetir perguntas básicas antes de dar continuidade ao atendimento.',
    ver: { para: '/imovel/PM-1042?agendar=1', rotulo: 'Solicitar uma visita' },
  },
  {
    titulo: 'Painel de acompanhamento',
    texto: 'Organização dos pedidos e acompanhamento das etapas do processo comercial.',
    valor: 'Melhor visibilidade sobre quais clientes aguardam retorno e quais visitas precisam de confirmação.',
    ver: { para: '/painel', rotulo: 'Abrir o painel' },
  },
  {
    titulo: 'Atendimento guiado',
    texto: 'Assistente digital para busca de imóveis e encaminhamento ao corretor.',
    valor: 'Facilitar a descoberta inicial sem substituir o relacionamento humano.',
    ver: { acao: true, rotulo: 'Abrir o Assistente PruMar' },
  },
]

const indicadores = [
  ['Quantidade de interessados', 'Novos contatos por período e por origem (site, assistente, WhatsApp).'],
  ['Solicitações de visita', 'Pedidos vinculados a cada imóvel, por bairro e faixa.'],
  ['Tempo até o primeiro contato', 'Do pedido no site à primeira mensagem do corretor.'],
  ['Visitas confirmadas', 'Quantas solicitações viram visitas com dia e hora marcados.'],
  ['Evolução das oportunidades', 'Passagem entre etapas do funil até a conclusão.'],
]

const escopos = [
  {
    nome: 'Essencial',
    resumo: 'Melhoria de experiência e captação de solicitações.',
    itens: ['Novo site responsivo com a identidade da PruMar', 'Catálogo com filtros e favoritos', 'Página de imóvel com galeria', 'Solicitação de visita com envio por WhatsApp'],
  },
  {
    nome: 'Profissional',
    resumo: 'Experiência completa, busca guiada, acompanhamento de leads e integração a definir.',
    itens: ['Tudo do Essencial', 'Busca guiada e comparação', 'Painel de interessados com login e permissões', 'Integração com o sistema imobiliário atual (a definir)'],
  },
  {
    nome: 'Avançado',
    resumo: 'Recursos anteriores mais automações e atendimento assistido por IA, conforme viabilidade.',
    itens: ['Tudo do Profissional', 'Automações de follow-up e lembretes', 'Assistente com IA via servidor seguro, se aprovado', 'Relatórios de desempenho comercial'],
  },
]

const dependencias = [
  'Acesso à API ou exportação do sistema imobiliário usado hoje (catálogo, fotos e status)',
  'Logotipo, manual de marca e fotografias oficiais dos imóveis',
  'Agenda dos corretores, para que visitas possam ser confirmadas pelo sistema',
  'WhatsApp Business (número oficial e, se desejado, API para automações)',
  'Domínio, hospedagem e política de privacidade revisada (LGPD)',
  'Aprovação de custos de uma API de IA, caso o assistente avançado seja escolhido',
]

export default function Proposta() {
  usePagina('PruMar + KODEX: proposta', { indexar: false })
  return (
    <div className="bg-branco">
      <section className="malha-escura on-dark bg-petroleo pb-24 pt-32 text-branco lg:pt-40">
        <div className="mx-auto max-w-[90rem] px-5 sm:px-8">
          <p className="inline-flex items-start gap-2 rounded-2xl border border-branco/20 px-3 py-1.5 text-xs text-branco/75 sm:items-center sm:rounded-full">
            <Lock className="h-3.5 w-3.5" aria-hidden="true" /> Apresentação interna. Fora da navegação pública; na produção, remover ou proteger com acesso privado.
          </p>
          <div className="mt-10 flex items-center gap-4 text-branco/80">
            <Simbolo tom="claro" className="h-9 w-8" />
            <span className="wordmark text-sm">PRUMAR</span>
            <span aria-hidden="true" className="text-champagne">+</span>
            <span className="wordmark text-sm">KODEX</span>
          </div>
          <h1 className="display mt-8 max-w-[20ch] text-[clamp(2.5rem,5.6vw,5.25rem)]">PruMar + KODEX: uma experiência digital que transforma interesse em oportunidade.</h1>
          <p className="mt-6 max-w-2xl text-xl leading-relaxed text-branco/80">
            Uma proposta de evolução digital para conectar pessoas, imóveis e corretores com mais eficiência.
          </p>
        </div>
      </section>

      <section aria-labelledby="oportunidade" className="py-24">
        <div className="mx-auto grid max-w-[90rem] gap-10 px-5 sm:px-8 lg:grid-cols-12">
          <h2 id="oportunidade" className="display text-[clamp(2rem,4vw,3.5rem)] text-petroleo lg:col-span-5">
            Oportunidade identificada
          </h2>
          <div className="space-y-5 text-lg leading-relaxed text-grafite lg:col-span-6 lg:col-start-7">
            <p>A PruMar já possui presença digital, catálogo de imóveis e canais de atendimento que funcionam.</p>
            <p>
              O próximo passo proposto pela KODEX é aprimorar a experiência de descoberta e a passagem do visitante interessado para o atendimento comercial,
              ampliando o que já existe em vez de substituir a estrutura da imobiliária.
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="solucoes" className="border-t border-linha py-24">
        <div className="mx-auto max-w-[90rem] px-5 sm:px-8">
          <h2 id="solucoes" className="display text-[clamp(2rem,4vw,3.5rem)] text-petroleo">
            Cinco soluções, um mesmo fluxo
          </h2>
          <ol className="mt-12 divide-y divide-linha border-y border-linha">
            {solucoes.map((s, n) => (
              <li key={s.titulo} className="grid gap-4 py-8 md:grid-cols-12 md:gap-8">
                <p className="rotulo text-champagne-700 md:col-span-2">Solução {n + 1}</p>
                <div className="md:col-span-5">
                  <h3 className="font-serif text-[1.75rem] leading-tight text-petroleo">{s.titulo}</h3>
                  <p className="mt-2 text-grafite-600">{s.texto}</p>
                  {'para' in s.ver ? (
                    <Link to={s.ver.para!} className="mt-3 inline-flex min-h-11 items-center text-mare underline underline-offset-4">
                      {s.ver.rotulo}
                    </Link>
                  ) : (
                    <button type="button" onClick={abrirAssistente} className="mt-3 inline-flex min-h-11 items-center text-mare underline underline-offset-4">
                      {s.ver.rotulo}
                    </button>
                  )}
                </div>
                <div className="rounded-[3px] bg-areia-50 p-5 md:col-span-5">
                  <p className="text-sm font-medium text-petroleo">Valor para o negócio</p>
                  <p className="mt-1 text-grafite">{s.valor}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="jornada" className="malha-escura on-dark bg-petroleo py-24 text-branco">
        <div className="mx-auto max-w-[90rem] px-5 sm:px-8">
          <h2 id="jornada" className="display text-[clamp(2rem,4vw,3.5rem)]">
            Demonstração de uma jornada real
          </h2>
          <p className="mt-4 max-w-2xl text-lg text-branco/75">
            Percorra o fluxo: escolha um imóvel, informe a faixa, solicite a visita e veja o pedido chegar ao painel, onde o corretor atualiza a situação.
          </p>
          <div className="mt-12">
            <Jornada />
          </div>
        </div>
      </section>

      <section aria-labelledby="indicadores" className="py-24">
        <div className="mx-auto max-w-[90rem] px-5 sm:px-8">
          <h2 id="indicadores" className="display text-[clamp(2rem,4vw,3.5rem)] text-petroleo">
            Indicadores para acompanhar
          </h2>
          <p className="mt-4 max-w-2xl text-lg text-grafite-600">Métricas que poderão ser medidas após uma eventual implantação. Não há resultados projetados aqui.</p>
          <ul className="mt-12 grid gap-px overflow-hidden rounded-[3px] bg-linha sm:grid-cols-2 lg:grid-cols-5">
            {indicadores.map(([t, d]) => (
              <li key={t} className="flex flex-col bg-branco p-6">
                <h3 className="font-serif text-xl leading-tight text-petroleo">{t}</h3>
                <p className="mt-2 flex-1 text-sm text-grafite-600">{d}</p>
                <div className="mt-6 flex h-12 items-end gap-1" aria-hidden="true">
                  {[3, 5, 4, 6, 5, 7, 6].map((h, k) => (
                    <span key={k} className="flex-1 rounded-t-[2px] border border-dashed border-linha" style={{ height: `${h * 12}%` }} />
                  ))}
                </div>
                <p className="mt-2 text-xs text-grafite-600">Dados disponíveis após a implantação</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="escopo" className="border-t border-linha bg-areia-50 py-24">
        <div className="mx-auto max-w-[90rem] px-5 sm:px-8">
          <h2 id="escopo" className="display text-[clamp(2rem,4vw,3.5rem)] text-petroleo">
            Escopo comercial sugerido
          </h2>
          <p className="mt-4 max-w-2xl text-lg text-grafite-600">
            O investimento depende da integração com o sistema imobiliário existente, da quantidade de funcionalidades e da infraestrutura escolhida.
          </p>
          <ul className="mt-12 grid gap-6 lg:grid-cols-3">
            {escopos.map((e, n) => (
              <li key={e.nome} className={`flex flex-col rounded-[4px] border p-7 ${n === 1 ? 'border-petroleo bg-white' : 'border-linha bg-white/60'}`}>
                <h3 className="font-serif text-[2rem] text-petroleo">{e.nome}</h3>
                <p className="mt-2 text-grafite-600">{e.resumo}</p>
                <ul className="mt-6 flex-1 space-y-2.5 text-[0.9375rem]">
                  {e.itens.map((it) => (
                    <li key={it} className="flex gap-3">
                      <span className="mt-2.5 h-px w-4 shrink-0 bg-champagne-700" aria-hidden="true" />
                      {it}
                    </li>
                  ))}
                </ul>
                <p className="mt-8 border-t border-linha pt-4 text-sm text-grafite-600">Investimento sob proposta</p>
              </li>
            ))}
          </ul>
          <p className="mt-8 text-sm text-grafite-600">
            As funcionalidades deste protótipo são demonstrativas: nenhuma delas está contratada ou implantada.
          </p>

          <h3 className="mt-20 font-serif text-[1.75rem] text-petroleo">O que depende da PruMar</h3>
          <ul className="mt-6 grid gap-3 md:grid-cols-2">
            {dependencias.map((d) => (
              <li key={d} className="flex gap-3 rounded-[3px] bg-white p-4 text-[0.9375rem]">
                <span className="mt-2.5 h-px w-4 shrink-0 bg-mare" aria-hidden="true" />
                {d}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="encerramento" className="malha-escura on-dark bg-petroleo-900 py-28 text-branco">
        <div className="mx-auto max-w-[90rem] px-5 sm:px-8">
          <h2 id="encerramento" className="display max-w-[18ch] text-[clamp(2.5rem,5.6vw,5rem)]">
            Mais do que apresentar imóveis. Aproximar pessoas de novas possibilidades.
          </h2>
          <p className="mt-6 max-w-2xl text-xl leading-relaxed text-branco/80">
            A KODEX propõe unir design, tecnologia e organização comercial para apoiar a evolução digital da PruMar, respeitando a estrutura que a imobiliária já
            possui.
          </p>
          {kodex.contatoUrl ? (
            <a
              href={kodex.contatoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-10 inline-flex min-h-14 items-center rounded-[3px] bg-branco px-7 text-petroleo transition-colors hover:bg-areia"
            >
              Conhecer a proposta da KODEX
            </a>
          ) : (
            <p className="mt-10 text-sm text-branco/60">Configure VITE_KODEX_CONTACT_URL para ativar o botão de contato da KODEX.</p>
          )}
        </div>
      </section>
    </div>
  )
}
