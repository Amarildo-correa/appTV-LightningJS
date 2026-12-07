# Fontes oficiais — Blits e Lightning 3

Levantamento de 07/12/2026. Idioma das fontes: inglês.

## Como montar os links

- **Markdown cru (melhor para ler com ferramentas):**
  `https://raw.githubusercontent.com/lightning-js/blits/master/docs/<caminho>.md`
- **GitHub (navegável):** `https://github.com/lightning-js/blits/blob/master/docs/<caminho>.md`
- **Site:** `https://lightningjs.io/v3-docs/blits/<caminho>.html`
  O site (repo `lightning-js/lightningjs.io`, VitePress) publica **só parte** das páginas. Se der 404, use o GitHub.

Branch padrão: `lightning-js/blits` → `master`; `lightning-js/renderer` → `main`.

## Documentação do Blits por assunto (`lightning-js/blits/docs/`)

| Assunto | Arquivos (`docs/...`) |
|---|---|
| Começo | `getting_started/intro.md`, `getting_started/getting_started.md`, `getting_started/file_structure.md` |
| Essenciais | `essentials/application_root.md`, `essentials/components.md`, `essentials/template_syntax.md`, `essentials/element_attributes.md`, `essentials/displaying_text.md`, `essentials/displaying_images.md`, `essentials/settings.md`, `essentials/runtime_settings.md` |
| Componentes | `components/component_state.md`, `components/props.md`, `components/computed_properties.md`, `components/watchers.md`, `components/methods.md`, `components/lifecycle_events.md`, `components/slots.md`, `components/utility_methods.md` |
| Entrada (controle remoto, teclas, foco) | `components/user_input.md`, `components/mouse_support.md` |
| Recursos embutidos | `built-in/directives.md`, `built-in/for-loop.md`, `built-in/layout.md` |
| Rotas | `router/basics.md`, `router/hooks.md`, `router/transitions.md` |
| Animações | `transitions_animations/transitions.md`, `plugins/animation.md` |
| Plugins | `plugins/global_app_state.md`, `plugins/language.md`, `plugins/storage.md`, `plugins/theme.md`, `plugins/text-to-speech-announcer.md` (acessibilidade), `plugins/custom_plugins.md` |
| Shaders | `shaders/webgl-shadertypes.md`, `shaders/canvas-shadertypes.md`, `shaders/importing-shaders.md`, `shaders/v2-conversion-guide.md` |
| Desempenho | `performance/lazy-loading.md`, `performance/profiling.md` |
| Testes | `testing/test-harness.md` (`renderComponent` de `@lightningjs/blits/testing`, roda em Node sem DOM) |
| Índice | `README.md`, `_sidebar.md` |

Tipos TypeScript da API pública: `index.d.ts` e `blits.d.ts` na raiz do repo (úteis para conferir assinaturas).

## Outros repositórios oficiais (`github.com/lightning-js`)

| Repo | Para quê |
|---|---|
| [blits](https://github.com/lightning-js/blits) | Framework; `docs/`, `CHANGELOG.md`, `packages/create-app` (gerador de projeto) |
| [blits-example-app](https://github.com/lightning-js/blits-example-app) | App de exemplo completo (`src/App.js`, `pages/`, `components/`, `keymapping.js`, `themes/`, `shaders/`, `api/`). Demo: https://blits-demo.lightningjs.io/ |
| [blits-components](https://github.com/lightning-js/blits-components) | Componentes prontos de referência. Site: https://lightningjs.io/blits-components |
| [renderer](https://github.com/lightning-js/renderer) | Lightning 3 Renderer (motor WebGL/Canvas). README é a doc principal; API: https://lightning-js.github.io/renderer/ |
| [blits-dev-tools](https://github.com/lightning-js/blits-dev-tools) | Extensão VS Code "Lightning Blits"; plugins ESLint/Prettier (ainda não publicados em 12/2026) |
| [lightningjs.io](https://github.com/lightning-js/lightningjs.io) | Fonte do site; `site/blogs/` tem posts técnicos (ver abaixo) |
| [benchmark](https://github.com/lightning-js/benchmark) | Benchmarks de desempenho |

## Blog oficial (Markdown em `lightning-js/lightningjs.io/site/blogs/`)

- `lightning3Release.md`, `lightning31release.md` — o que é o Lightning 3
- `blitsPreCompilation.md` — pré-compilação de templates
- `blitsAnnouncer.md` — anunciador (leitor de tela / TTS)
- `child-to-parent-communication-in-blits.md` — comunicação filho → pai
- `lng3FontRendering.md` — fontes SDF/MSDF
- `roadToPerformance.md` — desempenho

Ler: `gh api repos/lightning-js/lightningjs.io/contents/site/blogs/<arquivo> --jq .content | base64 -d`

## Sites

- Portal: https://lightningjs.io (docs gerais: https://lightningjs.io/docs/)
- Blits: https://lightningjs.io/v3-docs/blits/getting_started/intro.html
- Renderer (API): https://lightning-js.github.io/renderer/
- Extensão VS Code: https://marketplace.visualstudio.com/items?itemName=lightningjs.lightning-blits
- Plataforma de TV (APIs de dispositivo RDK): Firebolt — https://rdkcentral.github.io/firebolt/
