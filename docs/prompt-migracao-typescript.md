# Prompt: migrar o projeto para TypeScript

Prompt para migrar o projeto para TypeScript. Escrito em 07/12/2026, com o projeto em JavaScript puro (Blits 2.17, Vite 6, `node --test`, alvo Chromium 52). Foi validado numa cópia descartável (ver "Já verificado").

---

## Prompt (copiar a partir daqui)

Migre este projeto de JavaScript para TypeScript, em fases, sem mudar o comportamento nem o desempenho do app.

### Objetivo

Os tipos devem servir de mapa do código: quem lê (pessoa ou agente) entende o formato dos dados pela declaração do tipo, sem abrir as funções que o usam. Isso reduz leituras de arquivo e ciclos de "rodar, quebrar, depurar", que é onde se gastam mais tokens num projeto grande. Por isso:
- concentre os tipos de dados em poucos arquivos, fáceis de achar (ex.: `src/domain/tipos.ts`);
- prefira tipos explícitos nas fronteiras (retorno de `src/services`, props de componentes, funções exportadas de `src/domain`) e deixe a inferência cuidar do resto;
- não crie tipos genéricos ou utilitários sofisticados que exijam ler vários arquivos para entender.

### Regras do projeto (não mudam com a migração)

- Leia antes o `CLAUDE.md` e o `docs/README.md`.
- Build legado para **Chromium 52** via `@vitejs/plugin-legacy`. Os tipos somem na compilação, mas confira que nenhuma sintaxe ou API nova entrou junto (`AbortController`, `Promise.allSettled`, `structuredClone`, `ResizeObserver` continuam proibidos).
- Templates do Blits continuam em string, sem `${...}` nem comentários HTML; tokens por `$$theme.get(...)`.
- Cabeçalhos de origem e licença Apache-2.0 dos componentes adaptados ficam no topo, como estão.
- Não use exemplos de Lightning 2 nem `@lightningjs/ui-components`.

### Já verificado (07/12/2026)

- O Node 26 roda `.ts` direto no `node --test` (remoção nativa de tipos): não precisa de `tsx`.
- O pré-compilador do Blits aceita `.ts`; o `dist/` de um build com arquivos `.ts` saiu com o mesmo tamanho.
- O Blits traz tipos próprios (`Blits.Component`, plugins). O `$theme` se declara em `blits.d.ts` com `CustomComponentProperties`.
- **Use `typescript@~6.0`**: o `typescript-eslint` só aceita até a 6.0; a 7.x (compilador em Go) ainda não é suportada por ele.
- Imports entre arquivos `.ts` levam a extensão `.ts`, porque o Node não troca `.js` por `.ts`. O `tsconfig` precisa de `allowImportingTsExtensions`, `erasableSyntaxOnly` (sem `enum`/`namespace`) e `moduleResolution: "bundler"` (`node10` está obsoleto).
- O `eslint.config.cjs` atual usa `FlatCompat` e `babel-eslint` (obsoleto) e ignora `.ts`: reescreva em flat config nativo.

### Antes de começar: verificar, não supor

1. Consulte o Context7 (`/lightning-js/blits`) e a pasta `docs/` do repositório do Blits sobre:
   - como o `Blits.Component` tipa `props`, `state`, `computed`, `methods`, `hooks` e `input`;
   - o arquivo `blits.d.ts` para tipar plugins (`$theme`, `$language`, `$storage`, `$appState`) via `CustomComponentProperties`;
   - se o template do `npm create @lightningjs/app` com TypeScript traz um `tsconfig` de referência. Se trouxer, gere um projeto numa pasta temporária (fora do repositório) e use o `tsconfig` dele como base.
2. Confira que `node --test` roda `.ts` nesta máquina (Node 26: remoção nativa de tipos).
3. Confira na documentação do `typescript-eslint` como configurá-lo no formato flat config, junto com o Prettier já em uso.
4. Relate o que encontrou e quanto o Blits tipa de fato, antes de alterar arquivos.

### Fases

Faça uma fase por vez. Ao fim de cada uma, rode `npm test`, `npm run lint`, `npx tsc --noEmit` e `npm run build`, e faça um commit.

1. **Base**: `typescript@~6.0` e `typescript-eslint` como devDependencies; `tsconfig.json` com `strict`, `noEmit`, `allowJs: true`, `checkJs: false` (para conviver com `.js`), `allowImportingTsExtensions`, `erasableSyntaxOnly`, `moduleResolution: "bundler"`; `eslint.config` reescrito em flat config nativo; `blits.d.ts` com os plugins usados; scripts `typecheck` no `package.json`; `lint` e `lint-staged` cobrindo `.ts`; `vite.config.js` vira `vite.config.ts` (mantenha o `@ts-expect-error` do plugin do Blits se ainda não houver tipos).
2. **`src/domain`**: crie `tipos.ts` com os modelos (matéria, categoria, item de navegação, linha do catálogo) e converta os arquivos. Converta também `test/domain.test.js`. É a parte com mais ganho e menos risco.
3. **`src/services`**: tipe o retorno do RSS e os erros. O parse de XML externo deve validar os campos e devolver os tipos do domínio, sem `any` vazando para fora.
4. **`src/app` e `src/theme`**: tipe a configuração, as teclas e os tokens (use `as const` nos tokens para autocomplete em `$$theme.get(...)`, se o plugin permitir).
5. **`src/components`**: converta um componente simples primeiro (ex.: `feedback/Recado.js`), confirme no dev que ele renderiza igual e só então siga para os demais. Tipe as props. Não force tipos onde o Blits não os oferece: use um comentário curto explicando a lacuna.
6. **`src/pages`, `App`, `index`**: por último, porque concentram foco e teclas.
7. **Fechamento**: `allowJs: false`; atualize `CLAUDE.md` e `docs/README.md` (comandos, extensões e onde ficam os tipos); registre em `docs/desempenho.md` o tamanho do bundle antes e depois.

### Verificação de comportamento

- Compare o tamanho do `dist/` antes e depois: a diferença deve ser mínima.
- Não repita os testes extensos de desempenho: basta abrir o app no `npm run dev`/`preview`, ver que renderiza e navega, e comparar o `dist/`.
- Se algo piorar, pare e relate antes de continuar.

### Não faça

- Não use `any` para calar erros; use `unknown` com validação, ou um comentário `@ts-expect-error` com o motivo.
- Não refatore lógica junto com a conversão. Se achar um bug, anote e corrija num commit separado.
- Não troque o Blits, o Vite nem o runner de testes.
