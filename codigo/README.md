# PruMar Negócios Imobiliários: protótipo KODEX

Protótipo navegável de uma nova experiência digital para a PruMar (João Pessoa, PB), desenvolvido pela KODEX para apresentação comercial.

> **Tudo aqui é demonstrativo.** Imóveis, valores, interessados e corretores são fictícios. A identidade visual é uma proposta da KODEX e não substitui a marca oficial da PruMar.

## Como executar

Requer Node.js 20 ou superior.

```bash
npm install
npm run dev          # desenvolvimento em http://localhost:5173
npm run build        # checagem de tipos + build de produção em dist/
npm run preview      # serve o build em http://localhost:4173
npm test             # testes de lógica (filtros, busca guiada, WhatsApp, validação, assistente)
```

Testes de navegador (com `npm run preview` rodando):

```bash
node e2e/fluxo.mjs   # 18 fluxos de ponta a ponta (inclui teclado, celular e voltar do navegador)
node e2e/a11y.mjs    # auditoria axe-core (WCAG 2.2 AA) em 12 rotas
node e2e/margens.mjs # margens, alvos de toque e textos cortados em 360, 768, 1024 e 1440 px
```

Os scripts usam o Chrome do sistema (`/usr/bin/google-chrome`). Em outra máquina, ajuste `executablePath` ou rode `npx playwright install chromium` e remova essa opção.

### Prévia em arquivo único

```bash
npm run build:previa   # gera dist-previa/index.html
```

A prévia abre direto no navegador ou no painel de visualização, sem servidor. Usa ilustrações genéricas no lugar das fotos (funcionam sem internet) e rotas por hash. Para usar as ilustrações também no site normal: `VITE_IMAGENS=genericas npm run build`.

### Publicar no GitHub Pages

```bash
BASE_PATH=./ npm run build
# publique a pasta dist/ na branch gh-pages
```

Com `BASE_PATH=./` o site funciona em qualquer nome de repositório (a pasta é detectada pelo endereço), então dá para renomear o repositório sem gerar o build de novo. O `dist/404.html` redireciona rotas como `/imovel/PM-1042` para o app, que restaura o endereço. Para a imagem de compartilhamento aparecer no WhatsApp, troque `og:image` em `index.html` pela URL absoluta do site publicado.

## Rotas

| Rota | O que mostra |
|---|---|
| `/` | Home: hero cinematográfico, busca (filtros e "Encontre seu lugar"), seleção editorial, "Arquitetura de novas possibilidades", bairros, institucional |
| `/imoveis` | Catálogo com filtros na URL, chips removíveis, ordenação, grade editorial e lista compacta |
| `/imovel/:codigo` | Página do imóvel: galeria em tela cheia, ficha técnica, diferenciais, localização, perfil de investidor, agendamento |
| `/imovel/:codigo?agendar=1` | Abre direto o fluxo de solicitação de visita |
| `/favoritos`, `/comparar` | Favoritos salvos e comparação de até 3 imóveis |
| `/sobre`, `/atendimento` | Institucional e canais de contato |
| `/painel` | Painel comercial demonstrativo (fora da navegação, `noindex`) |
| `/proposta-kodex` | Apresentação comercial da KODEX (fora da navegação, `noindex`) |
| `/imoveis?simularErro=1` | Demonstra o estado de erro do catálogo |

## O que é demonstrativo

- **Catálogo** (`src/data/properties.ts`): 15 imóveis fictícios, marcados como ilustrativos na interface.
- **Fotos**: Unsplash License. As fotos de bairros mostram João Pessoa; o crédito indica o local informado pelo fotógrafo. As fotos de imóveis são genéricas.
- **Solicitações de visita**: ficam só na memória do navegador e somem ao recarregar. O envio real acontece pelo WhatsApp da PruMar, com mensagem pré-preenchida.
- **Painel**: sem login. Leads, telefones (prefixo 9 0000) e corretores são fictícios. Alterações nos leads fictícios ficam no `localStorage`; nenhum dado pessoal real é gravado.
- **Assistente PruMar**: roteiro com regras locais (`src/lib/assistant/engine.ts`), sem inteligência artificial. A interface `AssistantEngine` permite trocar o motor por um LLM chamado pelo servidor.
- **Mapa**: OpenStreetMap carregado só quando o visitante pede, mostrando a região aproximada do bairro (sem endereço exato).

## Integrações que dependem da PruMar

1. API ou exportação do sistema imobiliário atual: catálogo, fotos, status e códigos. O modelo em `src/data/types.ts` tem `externalId` para o mapeamento, e `src/lib/catalogo.ts` concentra filtros e ordenação.
2. Logotipo, manual de marca e fotografias oficiais. O site atual redireciona para `prumarimobiliaria.com.br`; a cor `#055C6C` usada como "maré" vem do `theme-color` publicado ali. O logotipo oficial não pôde ser verificado, então o símbolo do prumo é uma proposta da KODEX.
3. Agenda dos corretores, para que uma visita passe de "Solicitada" a "Confirmada" pelo sistema.
4. WhatsApp Business (número oficial e, se desejado, API para automações).
5. Backend do painel: API, banco de dados, autenticação individual com MFA, permissões por corretor, registro de acessos e retenção de dados (LGPD e Marco Civil).
6. Domínio, hospedagem, política de privacidade e confirmação do e-mail comercial (o briefing usa `@prumarimoveis.com.br`, e o site redireciona para outro domínio).
7. Aprovação de custos de API de IA, caso o assistente avançado seja contratado.

## Configuração

Copie `.env.example` para `.env`:

- `VITE_KODEX_CONTACT_URL`: destino do botão "Conhecer a proposta da KODEX" em `/proposta-kodex` (aceita `https://` ou `mailto:`). Padrão: site da KODEX no GitHub Pages.

Variáveis `VITE_` ficam visíveis no navegador: nunca coloque chaves ou senhas nelas.

## Segurança e privacidade

- Content-Security-Policy no build (`vite.config.ts`): scripts só do próprio domínio, imagens do Unsplash, iframe só do OpenStreetMap.
- Parâmetros da URL validados por allowlist antes de virar filtro; nenhum `dangerouslySetInnerHTML`.
- Mensagens de WhatsApp montadas com `encodeURIComponent`; campos livres limitados e sem quebras.
- Formulários com validação de nome, WhatsApp brasileiro (DDD e 9º dígito), e-mail e data.
- Exportação CSV do painel protegida contra injeção de fórmulas.
- Fontes servidas localmente (sem chamadas ao Google Fonts).
- `/painel` e `/proposta-kodex` com `noindex` e bloqueadas no `robots.txt`. Na produção, a proposta deve ser removida ou protegida, e o painel precisa de login real.

## Estrutura

```
src/
  config/site.ts           dados institucionais e contato da KODEX
  data/                    tipos, imóveis, bairros, fotos e leads fictícios
  lib/                     catálogo, busca guiada, WhatsApp, validação, assistente
  store/AppStore.tsx       favoritos, comparação, leads e avisos
  components/              layout, home, busca, imóvel, galeria, agendamento, assistente, proposta
  pages/                   uma página por rota (carregadas sob demanda)
e2e/                       testes de navegador e auditoria de acessibilidade
```

Stack: React 19, TypeScript, Vite, Tailwind CSS 4, Framer Motion, Lucide e React Router. A cena de arquitetura usa SVG animado em vez de WebGL e respeita `prefers-reduced-motion` com uma versão estática.
