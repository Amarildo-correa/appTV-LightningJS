# Ecossistema LightningJS — pacotes, versões e o que evitar

Versões conferidas no npm em 07/12/2026. Confira com `npm view <pacote> version` antes de usar.

## Lightning 3 (usar)

| Pacote | Versão | Papel |
|---|---|---|
| `@lightningjs/blits` | 2.17.1 | Framework de app (componentes, templates, rotas, plugins) |
| `@lightningjs/renderer` | 3.14.0 | Motor de renderização WebGL/Canvas (o Blits já inclui) |
| `@lightningjs/create-app` | 2.0.0 | Gerador de projeto: `npm create @lightningjs/app` |
| `@lightningjs/create-blits` | 2.1.0 | Mesmo propósito; o próprio README dele manda usar `npm create @lightningjs/app` |
| `@lightningjs/msdf-generator` | 1.4.0 | Converte .ttf/.otf/.woff em fontes SDF/MSDF |

Ferramentas: extensão VS Code `lightningjs.lightning-blits`. `@lightningjs/eslint-plugin-blits` e `prettier-plugin-blits` anunciados, ainda não publicados.

## Lightning 2 (não usar em projeto Blits)

`@lightningjs/core` 2.x, `@lightningjs/sdk` 5.x, `@lightningjs/cli` 2.x, `@lightningjs/ui-components`, `@lightningjs/ui`.
Sinais de que um exemplo é Lightning 2: `Lightning.Component`, `static _template()`, `_handleEnter`, `lng`, `Router` do SDK.
Repos antigos: `rdkcentral/Lightning`, `rdkcentral/Lightning-SDK`, `rdkcentral/Lightning-UI-Components`.

## Alternativas sobre o Lightning 3 (outros frameworks)

| Projeto | Pacote | Observação |
|---|---|---|
| SolidTV (SolidJS) | `@solidtv/solid` 1.8.1, `@solidtv/renderer` 2.0.11 | Saiu de `lightning-tv` para `github.com/solid-tv`; usa JSX; docs: https://solid-tv.github.io/solid/ |
| `@lightningjs/solid`, `@lightningtv/*` | — | Nomes antigos do SolidTV / Vue-Lightning; parados |
| React Lightning | `plexinc/react-lightning` | React reconciler para Lightning 3 |

Não misturar exemplos dessas alternativas com Blits: sintaxe e API diferentes.

## Plataforma de TV

- **RDK** (`github.com/rdkcentral`): middleware de set-top boxes/Smart TVs; mantém o Lightning 3.
- **Firebolt**: APIs de dispositivo para apps (lifecycle, device info etc.) — https://rdkcentral.github.io/firebolt/ — relevante só se o app for rodar em dispositivo RDK.

## Armadilhas na busca

Buscar "Lightning" traz produtos sem relação: Bitcoin Lightning Network, Salesforce Lightning (LWC), Lightning AI, LightningChart JS, Lightning CSS. Use termos como "Blits", "Lightning 3", "@lightningjs".
