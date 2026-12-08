# App Android TV / Google TV

App Kotlin com uma `Activity` e um `WebView` em tela cheia (sem Compose e sem Leanback). O Read on TV **vem do servidor**: o workflow `.github/workflows/pages.yml` publica o `dist/` no GitHub Pages a cada push na `main`, e o app abre `https://amarildo-correa.github.io/appTV-LightningJS/` (`URL_APP` em `android/app/build.gradle.kts`). Mudar a UI não exige nova versão na loja, e o APK de release fica em ~404 KB.

Dentro do APK não há página nenhuma: a abertura e a tela de carregamento são nativas (um único WebView, o do app):

1. **Splash do sistema** (SplashScreen API, `minSdk 31`, sem a biblioteca `core-splashscreen`): fundo `@color/fundo` e o logo estático (`res/drawable/logo.xml`, de `public/icons/marca.svg`; 288 dp, desenho de ~128 dp dentro do círculo da splash). Só cobre o início do processo.
2. **Tela de carregamento nativa** (`res/layout/tela_carregando.xml`), por cima do WebView, com o mesmo logo no mesmo tamanho e posição (a troca não pula). Depois de ~2 s entram três pontos quadrados (`#9B87FF`) que pulsam em sequência (escala e opacidade, defasados 150 ms, em loop): é um `AnimatedVectorDrawable` (`res/drawable/pontos.xml`), que roda na RenderThread e não engasga com o WebView ocupando a thread principal. Se o app abrir antes de 2 s, só se vê o logo.
3. Quando o canvas do Lightning existe, a tela sai com um fade-out único de 200 ms (`animate().alpha(0f).withLayer()`), revelando o app já desenhado. Fica no mínimo 1 s desde a abertura; se o canvas não aparecer em 10 s, sai mesmo assim e o app mostra os próprios erros. As animações param ao sair.
4. Sem rede, ou com o servidor fora do ar ou respondendo erro HTTP, a mesma tela mostra "Não foi possível conectar. Tentando de novo…" abaixo dos pontos e o app tenta de novo a cada 5 s. Quando a conexão volta, ele abre sozinho.

Outros pontos:
- O WebView do app só navega no host do servidor (TV-WB: não abre outro site nem o navegador).
- Voltar: o WebView não entrega essa tecla à página, então a Activity pergunta a ela (`window.readOnTV.voltar()`, `src/app/ponte.ts`). Na matéria, a página volta ao Início; na tela inicial, ou antes de o app aparecer, o app fecha e leva à tela inicial da TV (TV-DB).
- Deep link de cada tela: `readontv://materia/<id>` abre `#/materia/<id>` (`Links.kt`). Com o app aberto (`singleTask`), chega no `onNewIntent` e troca só a rota, sem recarregar. Teste: `adb shell am start -a android.intent.action.VIEW -d 'readontv://materia/<id>'`.
- Watch Next (Play Next): a página manda a matéria aberta ao app pela ponte `window.ReadOnTVNativo` (`addWebMessageListener`, só na origem do servidor), e `WatchNext.kt` grava um item com o deep link dela (`androidx.tvprovider`, permissão `WRITE_EPG_DATA`). Código pronto para o futuro: a gravação funciona, mas o Google TV só deve mostrar a fileira com o app publicado por uma conta de desenvolvedor. A diretriz do Watch Next limita os itens a filmes e episódios; notícia fica fora dela.
- `configChanges` inclui `density|screenSize|smallestScreenSize|screenLayout`: trocar resolução ou densidade não recria a Activity, e o palco é reescalado ao vivo (`src/app/redimensionar.ts`).
- Só o build de debug aceita uma URL pelo intent (`am start -d <url>`), permite HTTP (o preview do PC) e liga a depuração do WebView. O release abre sempre o `URL_APP`.
- Projeto Gradle (Kotlin DSL, catálogo `gradle/libs.versions.toml`): `minSdk 31` (TV-PS), `targetSdk 37`, compilado com a `android-37.2`.
- O AGP 9.0.1 avisa que só foi testado até a API 36.1, e o `gradle.properties` silencia esse aviso (`android.suppressUnsupportedCompileSdk=37.2`). O primeiro AGP estável que aceita a 37.x é o 9.5, mas ele só vai até a 37.0 e exige Gradle 9.6. Troque de versão quando houver um AGP testado com a 37.2.

## Comandos (na raiz)

```
npm run android:build        # APK de debug (android/app/build/outputs/apk/debug/)
npm run android:abrir        # instala o debug e abre o preview do PC (http://10.0.2.2:4174/)
npm run android:abrir -- servidor            # abre o URL_APP (GitHub Pages)
npm run android:abrir -- "https://amarildo-correa.github.io/appTV-LightningJS/?fps=1&teste=1"
npm run android:medir -- 3   # 3 rodadas de 30 toques de seta, 250 ms entre eles
npm run android:enter   # Enter do PC no emulador sem a repetição do Windows, como o Extended Controls (Pause liga/desliga)
```

Release: `cd android && gradlew bundleRelease` (a Play exige AAB, TV-G1) ou `assembleRelease`. A assinatura de release não está configurada: o artefato sai sem assinatura.

## Teste no emulador

1. Para abrir o preview (padrão do `android:abrir`), rode `npm run build` e suba o preview em **todas as interfaces**: o `npm run preview` escuta só em `[::1]`, que o emulador não alcança.
   ```
   npx vite preview --host 0.0.0.0 --port 4174 --strictPort
   ```
2. Com o emulador ligado (`GoogleTV_Limited_Hardware`): `npm run android:build`, depois `npm run android:abrir`.
3. Meça com `npm run android:medir` (Node ≥ 24, WebSocket nativo; só no build de debug, que expõe o DevTools).
4. Tela de carregamento e aviso de conexão: abra uma URL que falha, ex. `npm run android:abrir -- "http://10.0.2.2:9/"`.

## Cuidados

- **Densidade.** O palco 1920×1080 é escalado para a viewport (`src/domain/escala.ts`). A 320 dpi, a viewport fica em 960×540 (dpr 2) e o buffer em 1920×1080. Com `adb shell wm density 160` a viewport vai a 1920×1080 (dpr 1) e o buffer continua 1920×1080; volta com `adb shell wm density reset`. Dá para trocar com o app aberto: a página não recarrega.
- **Qualidade do buffer.** O padrão segue os pixels físicos até o tamanho do palco: `min(dpr, 1/fator)`, então a TV 1080p a 320 dpi desenha em 1920×1080 nítido (antes, 960×540 esticado e borrado). Com dpr ≥ 2 e ao menos 4 núcleos sobe até `min(dpr, 1.5)` × o tamanho CSS (TV 4K: 2880×1620). `?qualidade=<n>` força o valor; por exemplo, `?qualidade=1` a 320 dpi dá buffer de 960×540.
- **URL pelo `adb`.** O `abrir.sh` põe a URL entre aspas simples: sem isso, o shell do Android corta no `&` e perde os parâmetros seguintes.
- **Cache.** O GitHub Pages manda cache de ~10 min. Depois de um deploy, o app pode levar esse tempo para pegar a versão nova.
- **Teto de 60 FPS.** Os AVDs têm `hw.lcd.vsync=60`. Resultados perto de 60 significam "no teto" e não se comparam com o FPS de um monitor de 100 Hz.
- **Navegador.** O emulador usa o WebView do sistema (Chromium moderno), não o Chromium 52. O alvo antigo é medido no PC (ver `docs/desempenho.md`).
- O `medir.mjs` não usa a seta esquerda de propósito: ela leva o foco ao menu lateral e a tela cai em uma aba fora da prévia.

## Política da Play

A política de spam da Play ("Webviews and Affiliate Spam") proíbe apps cujo propósito principal é "provide a webview of a website without permission from the website owner or administrator". O site carregado é o deste repositório, publicado por você, e não o site da Agência Brasil, da qual o app só lê o RSS público. Com domínio próprio, o `assetlinks.json` em `/.well-known/` liga o app ao site. Para publicar faltam o AAB (TV-G1), a assinatura de release e as capturas de tela da ficha (TV-G4).

## Resultado de referência

`GoogleTV_Limited_Hardware` (2 núcleos, 1,5 GB de RAM, Android 16), 1920×1080: ~56–57 FPS navegando (teto 60), 0–1 quadro acima de 50 ms, heap JS ~14 MB.
