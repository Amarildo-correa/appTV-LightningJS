# Prompt: tela de abertura nativa no app Android TV

Cole o texto abaixo numa nova sessão do Claude Code, na raiz do repositório.

---

Objetivo de tudo abaixo: fluidez numa TV fraca, sem quadro vazio, sem salto e sem travada entre a abertura e o app.

No app Android TV (`android/`, Kotlin, uma Activity), troque a tela de carregamento em HTML (`android/app/src/main/assets/carregando.html`, num segundo WebView) por componentes nativos do Android. O Read on TV continua num único WebView que carrega `BuildConfig.URL_APP` (GitHub Pages). Contexto em `android/tools/README.md`.

- **Abertura:** use a SplashScreen API da plataforma (`minSdk 31`, sem a biblioteca `core-splashscreen`), com fundo `@color/fundo` e o logo **estático** de `public/icons/marca.svg` convertido em vector drawable, respeitando a área do ícone da splash (círculo de 160–192 dp). Ela só cobre o início do processo. Se o Google TV não mostrar a splash do sistema, use `windowBackground` com o logo centrado.
- **Tela de carregamento nativa:** logo depois, sobre o WebView, uma tela nativa com o mesmo logo, no mesmo tamanho e posição (a troca não pode pular), e embaixo dele **três pontos quadrados** (sem cantos arredondados: a identidade visual não usa border radius) na cor do logo (`#9B87FF`), que pulsam em sequência (escala e opacidade, defasados ~150 ms, em loop). Os pontos só aparecem depois de ~2 s; se o app ficar pronto antes, vê-se só o logo. Faça os pontos com um `AnimatedVectorDrawable` (roda na RenderThread e não engasga enquanto o WebView inicia e ocupa a thread principal), e não com `ObjectAnimator`. Sem bibliotecas. Nada de animar antenas ou a TV do logo.
- **Troca para o app:** tire a tela de carregamento quando o canvas do Lightning existir (a checagem por `evaluateJavascript` que já existe), com um fade-out único da tela inteira (opacidade 1 → 0 em ~200 ms com `animate().alpha(0f).withLayer()`, revelando o app já desenhado por baixo; não é a pulsação dos pontos), no mínimo 1 s desde a abertura e no máximo 10 s. Pare as animações ao sair.
- **Sem conexão / erro HTTP:** na mesma tela de carregamento, mostre "Não foi possível conectar. Tentando de novo…" abaixo dos pontos. Mantenha a nova tentativa a cada 5 s, e o app abre sozinho quando conectar.
- **Remover:** o segundo WebView, o `carregando.html`, o `WebViewAssetLoader` e a dependência `androidx.webkit`. Mantenha o resto como está: navegação restrita ao host, Voltar fecha o app, `configChanges`, URL pelo intent e depuração só no debug.
- **Testar** no `GoogleTV_Limited_Hardware` (não use o `GoogleTV_16`):
  - o logo aparece já no primeiro quadro;
  - o logo não pula da splash para a tela nativa;
  - os três pontos entram depois de ~2 s;
  - a troca para o app acontece sem piscar;
  - o aviso aparece com `npm run android:abrir -- "http://10.0.2.2:9/"`;
  - as setas respondem depois da troca;
  - trocar a densidade com o app aberto não recarrega a página.

  Informe o tamanho do APK de release antes e depois.
- Atualize `android/tools/README.md` e, se mudar algo, o `CLAUDE.md`. Faça o commit e o push na `main`.

Se algo for ambíguo, decida pelo mais simples.
