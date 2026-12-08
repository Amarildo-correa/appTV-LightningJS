# Prompt de implementação — feedback visual do OK ("press") e OK nas abas e na coluna

Prompt para outra sessão do Claude Code. Contexto: a tela Início já separa clique curto e long press do OK no cartão ([teclas-youtube-tv.md](teclas-youtube-tv.md), `apertarOk` e `soltarOk` em `src/pages/Inicio.ts`). Faltam o retorno visual de que o OK foi apertado e o OK nas abas e na coluna.

---

## Prompt

Duas mudanças no Início, no estilo do Google TV. Não faça commit.

### 1. Retorno visual do OK (escala) em tudo que é focável

Ao apertar OK, o item em foco encolhe um pouco e volta ao soltar. Vale para **todos** os botões e para o **cartão inteiro** (foto, título e tempo escalam juntos):

- cartões das linhas;
- itens da coluna de navegação (`ItemNavegacao`), inclusive os destinos que só mostram o recado "fora desta prévia";
- abas de editoria (`Aba`);
- ações do menu de contexto (Ler, Salvar, Ocultar), que já são `ItemNavegacao`.

**Parâmetros (já decididos)**

| Item | Valor |
|---|---|
| Escala no press | **0,96** |
| Aperta (keydown do OK) | 90 ms, `ease-out` |
| Solta (keyup) | 120 ms, `ease-out`, de volta a 1,0 |
| Propriedades animadas | só `scale` |
| Movimento reduzido (`reduzido` em `Inicio.ts`) | duração 0, sem animação |

Os valores vão para `src/theme/tokens.ts` (em `duracao`, mais um token de escala), sem números soltos.

**DRY.** Um só mecanismo para todos:
- Um estado `okApertado` no `Inicio` (verdadeiro entre o keydown e o keyup do OK, sem contar repetições `e.repeat`).
- Uma prop `pressionado` em `ItemNavegacao` e em `Aba`, com a mesma transição de `scale` (use um trecho comum, não copie a regra duas vezes). O `MenuContexto` repassa a prop aos seus `ItemNavegacao`.
- Só o item **em foco** recebe `pressionado` (`:pressionado="$okApertado && $focado"`).
- A escala parte do **centro** do item (confirme `mount`/`pivot` no Blits).

**Quando o OK age.** Hoje só o cartão age no keyup; nas outras zonas o OK age no keydown, e o foco sai do botão antes de o efeito aparecer. Para o press ser visto em todos, **o OK passa a agir ao soltar em qualquer zona** (o keydown só liga `okApertado`):
- Cartão: igual a hoje (keyup abre a matéria; 500 ms abre o menu de contexto, e o cartão volta a 1,0 quando o menu abre).
- Abas, coluna e ações do menu de contexto: a ação roda no keyup; não há long press nelas.
- Repetições do OK não reiniciam nem repetem a ação. Se o foco mudar com a tecla apertada, desligue `okApertado`.

**O cartão inteiro escala: verifique antes de implementar.** Os cartões são elementos simples no for-loop de `src/components/conteudo/Linha.ts`, e o for-loop do Blits não reage a mutações dentro dos itens (`docs/desempenho.md`). Antes de escolher o caminho, leia a documentação (Context7 `/lightning-js/blits`, `docs/README.md`) e teste com um protótipo mínimo se um atributo do item do loop que dependa de uma prop da `Linha` (por exemplo `:scale` ligado a `pressionado` e ao índice ativo) reage de verdade.
- Se reagir: aplique-o só ao item ativo, no próprio elemento do cartão, sem componente por cartão (foi o maior custo, decisão 1 de `docs/desempenho.md`).
- Se **não** reagir: pare e diga ao usuário, com a evidência. Não improvise (moldura que pulsa ou clone do cartão por cima foram descartados: o primeiro não escala a foto, o segundo deixa o cartão original aparecer ao redor).

### 2. OK nas abas e na coluna leva ao primeiro cartão

Mudanças na máquina de foco (`src/domain/navegacao.ts`, função pura):

- **Aba em foco + OK:** o foco vai para o **primeiro cartão** da aba (zona `cartoes`, linha 0, cartão 0), se houver linhas. Sem linhas, nada acontece. A aba selecionada não muda.
- **Coluna, item Início + OK:** a coluna fecha e o foco vai para o primeiro cartão (zona `cartoes`, linha 0, cartão 0). Hoje volta para `zonaAnterior`.
- **Coluna, outros destinos + OK:** continua mostrando o recado "fora desta prévia" (agora com o press).
- Inalterados: → na coluna (volta a `zonaAnterior`), ☰ (fecha a coluna e volta a `zonaAnterior`), ↓ nas abas, Voltar.

Atualize `test/domain.test.ts` com os casos novos (OK na aba, OK no Início da coluna, OK na aba sem linhas, OK em outro destino da coluna). Esta parte é lógica pura, então os testes valem.

### O que não fazer

- Nada de sombra ou blur animados (TV fraca). Não anime `x`/`y`/largura/altura: só `scale`.
- Não mude a duração do deslize do D-pad (`duracao.passoSegurado`) nem os 500 ms do long press.
- Não crie ação nova nas ações Salvar e Ocultar.

### Entrega

1. `okApertado` e a nova regra de keyup em `Inicio.ts`; `pressionado` em `ItemNavegacao`, `Aba`, `MenuContexto` e `Linha`.
2. Tokens novos em `src/theme/tokens.ts`.
3. Regras novas em `navegacao.ts` e testes em `test/domain.test.ts`.
4. Atualize `docs/spec.md` (OK agora age ao soltar em qualquer zona; OK nas abas e no Início da coluna), `docs/design-system.md` (medidas do press) e `docs/teclas-youtube-tv.md` §6.
5. `npm run typecheck`, `rtk bypass npm run lint` e `npm test` limpos.

### Verificação (enxuta, de propósito)

No navegador do dev (`?teste=1`, com `window.__inicio`), uma vez, só estes casos:
- um cartão (OK segurado ~300 ms: encolhido; ao soltar, abre a matéria);
- um botão da coluna e uma aba (OK segurado: encolhidos; ao soltar, a ação roda);
- aba + OK e Início + OK: o foco chega ao primeiro cartão.

Não meça FPS, não repita em outro emulador e não grave vídeo. Deixe o usuário conferir a sensação.

### Ao terminar

Resuma em português: o que mudou, qual caminho do cartão funcionou, o que não foi testado. Não faça commit sem o usuário pedir.

---

## Referência (o que foi observado no Google TV)

Medido no emulador `GoogleTV_16`, com captura de tela irregular. Tome como indicativo, não como valor exato:

- Cartão em foco com OK apertado: encolhe pouco e volta (~220 → ~213 px, algo como 0,96).
- O anel de foco pulsa continuamente (~2,8 s por ciclo), mesmo sem tecla.
- OK segurado num cartão abre uma tela de menu do sistema, o mesmo padrão do nosso long press.
- Duração e curva (90 ms / 120 ms, `ease-out`) são recomendação para TV fraca, não valores medidos.
