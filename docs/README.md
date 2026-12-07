# Documentação de referência — Web TV com Lightning 3 + Blits

Índice das fontes de documentação para criar apps de TV (web) com **Lightning 3** (renderer) e **Blits** (framework de app).
Levantamento feito em **07/12/2026**. Versões e links podem mudar: confira antes de afirmar algo como atual.

## Arquivos desta pasta

| Arquivo | Conteúdo |
|---|---|
| [fontes-blits-lightning3.md](fontes-blits-lightning3.md) | Mapa da documentação oficial, por assunto, com links do site e do GitHub (Markdown cru) |
| [consulta-e-ferramentas-ia.md](consulta-e-ferramentas-ia.md) | Como consultar as docs nesta máquina (Context7, `gh`, `curl`) e o que existe (ou não) de IA/MCP/skills para LightningJS |
| [ecossistema-e-versoes.md](ecossistema-e-versoes.md) | Pacotes npm, versões, o que é Lightning 2 × 3, SolidTV, RDK/Firebolt, e o que evitar |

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
