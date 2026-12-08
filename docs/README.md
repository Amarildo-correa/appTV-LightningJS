# Documentação de referência — Web TV com Lightning 3 + Blits

Índice das fontes de documentação para criar apps de TV (web) com **Lightning 3** (renderer) e **Blits** (framework de app).
Levantamento feito em **07/12/2026**. Versões e links podem mudar: confira antes de afirmar algo como atual.

## Arquivos desta pasta

| Arquivo | Conteúdo |
|---|---|
| [fontes-blits-lightning3.md](fontes-blits-lightning3.md) | Mapa da documentação oficial, por assunto, com links do site e do GitHub (Markdown cru) |
| [consulta-e-ferramentas-ia.md](consulta-e-ferramentas-ia.md) | Como consultar as docs nesta máquina (Context7, `gh`, `curl`) e o que existe (ou não) de IA/MCP/skills para LightningJS |
| [ecossistema-e-versoes.md](ecossistema-e-versoes.md) | Pacotes npm, versões, o que é Lightning 2 × 3, SolidTV, RDK/Firebolt, e o que evitar |
| [arquitetura-clientes-api.md](arquitetura-clientes-api.md) | Direção futura: clientes com contrato OpenAPI (REST, JSON), BFF, cache e pré-carga do próximo conteúdo |
| [teclas-youtube-tv.md](teclas-youtube-tv.md) | Como o YouTube na TV trata teclas (clique curto, long press, repetição do D-pad, ☰) e como replicar no Blits |
| [prompt-feedback-press.md](prompt-feedback-press.md) | Prompt de implementação do feedback visual do OK ("press", escala 0,96) no cartão |

## Ordem de consulta recomendada

1. **Context7** `/lightning-js/blits` — rápido, já conectado ao Claude Code (MCP `claude_ai_Context7`).
2. **Markdown cru do repositório do Blits** (`lightning-js/blits`, pasta `docs/`, 44 arquivos) — a fonte mais completa e atual; o site publica só uma parte.
3. **Código do app de exemplo** `lightning-js/blits-example-app` — para padrões reais (rotas, foco, teclas, temas).
4. **Site** https://lightningjs.io/v3-docs/blits/getting_started/intro.html — mesma doc, formatada.
5. **Busca na web** só como último recurso: resultados misturam "Lightning" de Bitcoin, Salesforce, Lightning AI e LightningChart.

## Regras rápidas

- Blits usa **templates em string** com sintaxe tipo XML (`<Element>`, `<Text>`), **não JSX nem HTML/DOM**. Renderiza em WebGL/Canvas.
- Tela de referência **1920×1080**; navegação por **controle remoto/teclado** (foco), não por ponteiro.
- Novo projeto: `npm create @lightningjs/app`, depois `npm install` e `npm run dev`.
- **Não** usar exemplos de Lightning 2 (`@lightningjs/core`, `@lightningjs/sdk`, `@lightningjs/cli`, `Lightning.Component`) — é outra API.
- O `AGENTS.md` do repositório do Blits é para quem **desenvolve o framework**, não para quem faz apps.

## Estrutura do projeto e comandos

- `src/domain` (funções puras, testadas), `src/services` (RSS), `src/components` (apresentação, por props), `src/pages/Inicio.ts` e `src/pages/Materia.ts` (donas do foco e das teclas; rotas `#/` e `#/materia/:id` em `src/App.ts`), `src/theme/tokens.ts`. Tudo em TypeScript; os tipos de dados ficam em `src/domain/tipos.ts` e os plugins do Blits em `blits.d.ts`.
- Docs do app: [spec.md](spec.md), [design-system.md](design-system.md), [desempenho.md](desempenho.md).
- Comandos: `npm run dev`, `npm run build`, `npm run preview`, `npm test` (`node --test test/`, roda `.ts` direto), `npm run typecheck` (`tsc --noEmit`), `npm run lint`.
- Parâmetros de URL: `?fps=1` (contador de FPS), `?narrador=1`, `?teste=1` (expõe `window.__inicio` no build), `?inspetor=1` (inspetor do Blits, só no dev).
