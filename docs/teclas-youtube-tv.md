# Teclas no YouTube na TV: clique curto, long press e repetição

Estudo de como o **YouTube na TV** (app web "kabuki", o mesmo que roda no Cobalt das TVs) trata as teclas do controle, para replicar o padrão no Read on TV.
Levantamento feito em **07/12/2026**, no build `kabuki.base_cr.en_US.A4cCGRmn8QY.es6.O`. O código é minificado: os nomes de função citados (`$ob`, `Uob`...) valem só para esse build.

## Como foi feito

- **Código:** leitura do JS servido para o user agent da TV (`Cobalt/25.lts ... Google_ATV_sabrina_2024 ... com.google.android.youtube.tv/5.10.302`): módulo `base` e o pacote de módulos carregados depois dele (`main` e outros ~37).
- **Medição:** Chrome isolado (perfil próprio, mesmo user agent, conta logada, janela em primeiro plano). Os eventos `keydown`/`keyup` foram sintéticos (o app não confere `isTrusted`), com repetições a cada 50 ms, o ritmo típico do Android TV. As medições foram feitas na página Inscrições (`#/browse?c=FEsubscriptions`).
- **Atenção:** com a janela em segundo plano, o Chrome atrasa os timers e as medições saem erradas (um keyup de 100 ms saiu em 732 ms).

## 1. Arquitetura: um despachante só, por nome de ação

Todas as teclas de navegação passam por **um** despachante global (`_.IG`). Ele converte o keyCode em nome de ação e procura um handler com esse nome, primeiro no componente focado e depois subindo pelos pais (`Vob`/`Wob`).

| keyCode | Handler procurado | Redirecionamento de foco declarativo |
|---|---|---|
| 13 Enter | `onSelect`, `onLongPress` | `onSelectFocus` |
| 8 Backspace, 27 Escape | `onBack` | `onBackFocus` |
| 38 ↑ / 40 ↓ | `onUp` / `onDown` | `onUpFocus` / `onDownFocus` |
| 37 ← e 177 Previous | `onLeft` | `onLeftFocus` |
| 39 → e 176 Next | `onRight` | `onRightFocus` |

- **Propagação:** o primeiro handler encontrado é chamado. Se ele não chamar `preventDefault()`, o evento continua subindo para o pai. Por isso "não tratei" equivale a "deixa o pai tratar".
- **Redirecionamento de foco (`on*Focus`):** em vez de uma função, o componente pode declarar o `focusId` do filho que recebe o foco quando aquela tecla é apertada.
- **Next/Previous viram setas:** 176/177 (teclas de faixa do controle) contam como → e ←. Em idioma RTL, ← e → são trocadas antes do despacho.
- **Outras teclas:** mídia, busca (83 S, 170), voz (191) e volume têm tratamento próprio, fora desse despachante. A tabela completa de keyCodes do app (`_.MA`) está no levantamento anterior e não se repete aqui.

## 2. Clique curto: keydown ou keyup?

A regra depende de o elemento focado ter ou não uma ação de long press:

| Situação | Quando a ação dispara |
|---|---|
| Setas, Voltar e Enter **sem** `onLongPress` | No **keydown**, inclusive em cada repetição (`e.repeat`) |
| Enter **com** `onLongPress` (cartões de vídeo) | No **keyup**, se o long press ainda não disparou |
| Ponteiro (mouse ou controle com cursor) | No pointerdown/mousedown |

Medido: Enter segurado por 450 ms num cartão → a rota mudou para `#/watch` **16 ms depois do keyup**. Antes de soltar, nada aconteceu.

## 3. Long press (Enter segurado)

Só existe no Enter e só vale quando o dispositivo declara `supports_long_press` (flag de ambiente; ligada no perfil Cobalt/Chromecast). O algoritmo (`$ob`):

1. **keydown (o primeiro):** chama `preventDefault()` e `stopPropagation()`, instala um listener de captura que **descarta as repetições de keydown do Enter** até o keyup, e arma um timer de **500 ms**.
2. **Timer vence (tecla ainda apertada):** chama `onLongPress(evento)`.
   - Se ele devolve `true` (ação consumida), o app instala outro listener de captura que **engole o próximo keyup do Enter**. Assim, soltar a tecla não dispara o clique.
   - Se devolve `false`, o keyup seguinte ainda dispara `onSelect`.
3. **keyup antes dos 500 ms:** cancela o timer e chama `onSelect`, o clique curto.

Quem usa o long press:
- **Cartão de vídeo** (`yt-lockup-view-model`): executa o `onLongPressCommand` do servidor (`showMenuCommand`), que abre o **menu de contexto** do vídeo.
- **Tecla do teclado virtual** (`YtKeyboardKey`): mostra os caracteres alternativos (acentos).
- **Sugestão de busca:** abre a ação extra da sugestão, quando o experimento está ligado.

Medido, com Enter segurado por 1 s num cartão:

| Tempo | Evento |
|---|---|
| 0 ms | keydown, o app chama `preventDefault` |
| 543 ms | O menu abre e o foco vai para "Reproduzir" (500 ms do timer + desenho) |
| 1002 ms | keyup, engolido: o vídeo não abre |
| Escape depois | O menu fecha e o foco volta ao **mesmo cartão** |

O app ainda tem um evento de telemetria `WOULD_SHOW_LONG_PRESS_EDU_TOAST`, um aviso que ensina o gesto ao usuário.

## 4. Repetição contínua do D-pad

O YouTube **não cria timer de repetição próprio**: quem repete é o sistema (keydown com `repeat: true`). O ritmo da navegação sai de duas regras da lista virtual (`_.hI`).

**a) Uma animação por vez; o resto fica na fila.** A cada keydown, a lista calcula o índice seguinte (`ga`):
- Se a lista **não está animando**, o foco muda na hora.
- Se **está animando** (rolando), o índice fica guardado como pendente (`Vi`) e é aplicado quando a animação termina. As repetições que chegam durante a animação se acumulam nesse pendente e não viram passos extras.

Duração da animação: `horizontalListDurationMs` (padrão 200 ms; o servidor pode mudar) e `verticalListDurationMs` (300 ms).

**b) Modo "rolagem contínua" depois de 2 s.** Na primeira tecla, a lista guarda o instante. Se a tecla continua segurada por **2 s ou mais**, liga `isScrolling`: a curva da transição vira **`linear`** (velocidade constante, sem "freia e acelera" a cada item). No keyup, `isScrolling` desliga.

Também há a flag "navegando", ligada a cada passo e desligada **2 s depois do keyup**. Enquanto está ligada, trabalhos de baixa prioridade ficam adiados, como a prévia de vídeo do cartão focado.

Medido, com a tecla segurada por 3 s e repetições a cada 50 ms:

| Direção | Comportamento observado | Ritmo |
|---|---|---|
| → numa fileira | Rajadas de ~3 passos a cada ~60 ms (enquanto não precisa rolar) e pausa de ~400 ms enquanto a fileira rola | 21 passos em 3 s (~7/s) |
| ↓ entre fileiras | Uma fileira a cada ~320 ms (a duração da animação vertical) | 10 passos em 3 s (~3/s) |
| Depois do keyup | O passo que estava na fila ainda é aplicado: **anda 1 item a mais** (até 2 no teste com fileira horizontal) | — |

## 5. Botão de menu ☰

O YouTube na TV **não mapeia** tecla de menu: na tabela de keyCodes não há 93 (`ContextMenu`) nem o 82 do Android (`KEYCODE_MENU`). No Android TV o ☰ costuma ser tratado pelo sistema ou pelo app nativo, e o "mais opções" do YouTube sai do long press do Enter.

Para o Read on TV, o caminho seguro é o mesmo já usado no Voltar ([src/app/ponte.ts](../src/app/ponte.ts)): o WebView não garante repassar a tecla à página, então a Activity intercepta `KEYCODE_MENU` e chama a página. Ainda falta confirmar no `GoogleTV_16` (`adb shell input keyevent KEYCODE_MENU`) se o WebView entrega algum keydown (o esperado no Chromium é keyCode 93, `key: "ContextMenu"`).

## 6. Como replicar no Read on TV (Blits)

> **Implementado em 08/12/2026:** clique curto, long press (menu de contexto do cartão) e tecla segurada em `src/pages/Inicio.ts` (`apertarOk`, `soltarOk`, `tecla`); zonas e ☰ em `src/domain/navegacao.ts`; painel em `src/components/navegacao/MenuContexto.ts`; ☰ no Android em `MainActivity.dispatchKeyEvent` → `window.readOnTV.menu()`. Tempos em `duracao` de `src/theme/tokens.ts`. **Mudança posterior:** o OK passou a agir ao soltar (keyup) em qualquer zona, não só no cartão, para o retorno visual do aperto (`okApertado`, escala 0,96) aparecer antes de o foco mudar; só o cartão tem long press. OK numa aba leva ao 1º cartão; OK no Início da coluna devolve o foco ao último cartão em foco (os rails não se movem). Depois, os outros destinos ganharam tela própria (`NAV[].tela`, zona `destino`): OK, → e ☰ na coluna entram no conteúdo do destino em foco e restauram o foco que ele lembra. O trecho "Só os elementos com ação longa passam a clicar no keyup" abaixo descreve o YouTube, não mais o app. O texto abaixo é o estudo que guiou a implementação.

O Blits já dá as peças: o handler de `input` roda no keydown, inclusive nas repetições, e a função que ele **devolve** roda no keyup (só a última devolvida). `this.$setTimeout` cancela o timer sozinho quando o componente é destruído.
Atenção: o `holdTimeout` do Blits **não** é long press. Ele só atrasa a troca de foco entre componentes enquanto a tecla está segurada.

### 6.1 Enter com long press (esboço)

```ts
// Valores do YouTube: 500 ms para o long press; clique no keyup.
const LONG_PRESS_MS = 500

input: {
  enter(e) {
    if (e.repeat) return this.soltarEnter // repetições: ignora, mantém o mesmo keyup
    this.longPressDisparou = false
    this.timerEnter = this.$setTimeout(() => {
      this.timerEnter = 0
      this.longPressDisparou = this.abrirBarraLateral() // true = consumiu o keyup
    }, LONG_PRESS_MS)
    return this.soltarEnter
  },
},
methods: {
  soltarEnter() {
    if (this.timerEnter) {
      this.$clearTimeout(this.timerEnter)
      this.timerEnter = 0
      this.acaoCurta() // clique curto
    } else if (!this.longPressDisparou) {
      this.acaoCurta() // long press devolveu false: o clique ainda vale
    }
    this.longPressDisparou = false
  },
}
```

Regras que vêm do YouTube:
- Só os elementos **com** ação longa passam a clicar no keyup. Os outros continuam no keydown, como hoje, porque esperar o keyup deixa tudo mais lento.
- Repetições do Enter durante o long press são ignoradas.
- Se o long press consumiu a tecla, o keyup não faz nada. Ao fechar a barra lateral, o foco volta ao elemento de origem.
- Opcional: um retorno visual durante os 500 ms (ex.: o cartão "afunda" levemente) para o usuário perceber que segurar faz algo.

### 6.2 Repetição do D-pad

Antes desta mudança, o Início limitava a repetição a **um passo por quadro** (`requestAnimationFrame`) e desligava o deslize com a tecla segurada. Para chegar à sensação do YouTube:
- **Ritmo pela animação, não pelo quadro:** com a tecla segurada, aceitar o próximo passo só quando a transição de rolagem anterior acabar. Isso dá cerca de 3 fileiras/s na vertical (~300 ms) e 5–7 cartões/s na horizontal (~200 ms). Na TV fraca, isso também evita empilhar transições.
- **Easing linear depois de 2 s segurando**, e volta ao easing normal no keyup.
- **Adiar trabalho pesado** (carregar imagens fora da tela, prévias) enquanto `segurando` e por 2 s depois do keyup.
- **Sem passo extra:** o YouTube anda 1 item a mais depois de soltar a tecla. Aqui dá para fazer melhor: no keyup, descartar o passo pendente.

### 6.3 Player e botão ☰ (futuro)

| Gesto | Ação planejada | Implementação |
|---|---|---|
| Enter curto no player | Play/pause ou mostrar controles | Keyup (o player terá long press) |
| Enter segurado 500 ms | Abrir a barra lateral | Padrão 6.1, devolvendo `true` |
| ☰ (menu) | Abrir a `ColunaNavegacao` | Android: `dispatchKeyEvent` com `KEYCODE_MENU` → `window.readOnTV.menu()` na [ponte](../src/app/ponte.ts). Web: `93: 'menu'` no [keymap](../src/app/teclas.ts), a confirmar no emulador |
| Mídia (179 play/pause, 19, 250, 228, 227) | Controles do player | Novas entradas no keymap, só no player |

## Números de referência

| Parâmetro | YouTube na TV |
|---|---|
| Tempo para long press | 500 ms |
| Clique de elemento com long press | No keyup |
| Clique de elemento sem long press | No keydown |
| Animação de rolagem horizontal | 200 ms (padrão; o servidor pode mudar) |
| Animação de rolagem vertical | 300 ms |
| Segurando há mais de X → easing linear | 2 s |
| Trabalho de baixa prioridade volta depois do keyup | 2 s |
| Repetição do sistema (Android TV) | ~50 ms (o app não depende dela) |
