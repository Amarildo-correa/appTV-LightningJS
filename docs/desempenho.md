# Desempenho — decisões e números

Prioridade do projeto: TV fraca e antiga. Medido no Chromium 52.0.2743.0 (build legado) e no Chrome moderno com CPU 6× mais lenta, a 1920×1080 (pior caso).

## Decisões

1. **Sem componente por cartão.** Os cartões são elementos simples no for-loop da `Linha`. Era o maior custo ao descer de linha.
2. **Texto do cartão pronto.** `paraCartao()` (`src/domain/materias.ts`) roda uma vez por aba, não por montagem.
3. **Moldura de foco única** no palco, em vez de 2 retângulos por cartão.
4. **Tecla segurada** (padrão do YouTube na TV, [teclas-youtube-tv.md](teclas-youtube-tv.md)): um passo por animação, 200 ms na horizontal e 300 ms na vertical, e o deslize dura o passo. As repetições que chegam antes são descartadas, sem fila. São ~5 passos/s, contra até 20 com o descarte por quadro (rAF) usado antes, então há menos linhas e cartões montados por segundo. A prop `enxuta` da `Linha` tira o cartão adiantado e, nas linhas fora de foco, o anterior; os demais montam ao soltar a tecla. Os FPS da tabela abaixo foram medidos com o modelo anterior (rAF, deslize desligado) e não foram refeitos.
5. **Virtualização** das linhas e `gpuMemory` com teto de 96 MB: o renderer não redimensiona imagens, e cada foto de 1170×700 ocupa ~3,3 MB de GPU.
6. **Build enxuto:** sem o `.config.json` das fontes. Os `.ttf` ficam (cerca de 1,2 MB) por serem as web fonts do fallback Canvas (item 9).
7. **`index.html` sem `<style>` inline**, usando atributos `style`: evita o erro intermitente `vite:html-inline-proxy` no Windows (letra do drive).
8. **Inspetor** só com `?inspetor=1` no dev (o texto espelhado no DOM aparecia sobre o canvas).
9. **Fallback Canvas sem WebGL.** WebGL (texto MSDF) é o padrão. Quando o Chromium não entrega o contexto (WebGL na lista de bloqueio em TV de entrada; no emulador `GoogleTV_Limited_Hardware`: `EGL_BAD_CONFIG: no ES 3.2 support` e `WebGL1 blocklisted`), o app sobe com `renderMode: 'canvas'` e as fontes como web fonts (`.ttf`). Sem isso, o renderer lança `Unable to create WebGL context` e o APK fica na tela de carregamento. A detecção fica em `src/app/webgl.ts`, e `?canvas=1` força o fallback. Se o WebGL falhar depois (o renderer não cria o contexto, ou o contexto cai e não volta em 10 s, o prazo de recuperação do renderer), o app recarrega com `?canvas=1` na mesma rota. Os dois backends entram no bundle (sem `blits.renderMode` no `vite.config.ts`).
10. **Sem animação em aparelho fraco** (padrão do YouTube na TV, que escolhe o nível de animação pelo aparelho): com 2 núcleos lógicos ou menos (`navigator.hardwareConcurrency`), o app liga o movimento reduzido de `src/app/movimento.ts`, o mesmo do `prefers-reduced-motion`. Deslizes, piscadas e press passam a mudar de uma vez. A cadência da tecla segurada continua a mesma.

## Achados do Blits/renderer

- Texto só ganha layout com o pai em alpha > 0 e dentro da tela. Textos medidos escondidos usam alpha 0,001. O Blits não repassa `forceLoad`.
- Texto escondido pode emitir `loaded` com largura 0: os `@loaded` ignoram `w <= 0`.
- A raiz do template é o "wrapper": `color` e `alpha` não valem nela (`Recado` tem um `<Element>` externo).
- O for-loop não reage a mutações dentro dos itens; o índice ativo fica em `indiceAtivo`, no topo do estado.
- O foco é repassado no hook `focus` do `App` (o Launch foca o App depois do `ready`).
- Chrome 52: sem `awaitPromise` no CDP, sem `AbortController`, `Promise.allSettled`, `structuredClone`, `ResizeObserver`, nem opções de resize em `createImageBitmap`.

## Números

**Chromium 52, sem throttle** (antes das otimizações): parado ~66 FPS; segurando → ~60; segurando ↓ ~56; toques ~57; troca de abas ~66. Heap JS 25 MB, estável após 3 rodadas (sem vazamento). Nós: 332 → 286 na abertura, 218 depois de navegar (61 de texto). Memória de textura 48 MB na abertura, até ~65 MB, teto 96 MB.

**Chrome moderno, CPU 6× mais lenta** (antes → depois):

| Cenário | Antes | Depois |
|---|---|---|
| Segurando ↓ | 75,7 FPS, pior quadro 70 ms | 83,1 FPS, pior 60 ms |
| Toques ↑ | 73 FPS, 6 quadros longos | 86–94 FPS, 0–2 quadros longos |
| Segurando → | 94 FPS | 96–97 FPS |
| Troca de abas | ~89 FPS | ~90 FPS |
| Parado | 100 FPS | 100 FPS |

Descer uma linha (parte síncrona): 22–34 ms → ~21 ms.

**Bundle (gzip -9):** legado 114 kB, polyfills 52 kB, moderno 117 kB.

## Ideias não feitas

- `renderQuality` mais baixo.
- Segurando ↓, adiar também a montagem da linha +2.

## Migração para TypeScript (07/12/2026)

`dist/` medido antes e depois da conversão de todos os arquivos para `.ts`: **1.726.267 bytes nos dois casos** (a diferença ficou em dezenas de bytes entre as fases). Os tipos somem no esbuild e o pré-compilador do Blits aceita `.ts`, então o bundle e o desempenho não mudam. Não se repetiram os testes de FPS/foco desta página.
