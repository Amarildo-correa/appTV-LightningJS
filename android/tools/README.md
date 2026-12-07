# App Android TV / Google TV

App Kotlin com uma `Activity` e um `WebView` em tela cheia (sem Compose e sem Leanback) que roda o Read on TV. O `dist/` da raiz vai nos assets do APK e é servido pelo `WebViewAssetLoader` em `https://appassets.androidplatform.net/`, então o app abre sem rede. O RSS e as fotos continuam vindo da Agência Brasil (`Access-Control-Allow-Origin: *`).

- Projeto Gradle em `android/` (Kotlin DSL, catálogo `gradle/libs.versions.toml`): `minSdk 31` (TV-PS), `targetSdk 37`, compilado com a `android-37.2`.
- O AGP 9.0.1 avisa que só foi testado até a API 36.1. O `gradle.properties` silencia esse aviso (`android.suppressUnsupportedCompileSdk=37.2`). O primeiro AGP estável que aceita a 37.x é o 9.5, mas ele só vai até a 37.0 e exige Gradle 9.6. Troque de versão quando houver um AGP testado com a 37.2.
- Só o build de debug aceita uma URL pelo intent (`am start -d <url>`), permite HTTP (o preview do PC) e liga a depuração do WebView. O release abre só os assets.
- Voltar fecha o app e leva à tela inicial da TV (TV-DB). Se o WebView falhar (página principal, processo de renderização ou WebView ausente), aparece um aviso simples.
- `configChanges` inclui `density|screenSize|smallestScreenSize|screenLayout`: trocar resolução ou densidade não recria a Activity e o palco é reescalado ao vivo (`src/app/redimensionar.ts`).

## Comandos (na raiz)

```
npm run android:build        # gera o dist/ e o APK de debug (android/app/build/outputs/apk/debug/)
npm run android:abrir        # instala o APK de debug e abre o preview do PC (http://10.0.2.2:4174/)
npm run android:abrir -- assets              # abre o dist/ empacotado no APK
npm run android:abrir -- "http://10.0.2.2:4174/?fps=1&teste=1"
npm run android:medir -- 3   # 3 rodadas de 30 toques de seta, 250 ms entre eles
```

Release: `npm run build`, depois `cd android && gradlew bundleRelease` (a Play exige AAB, TV-G1) ou `assembleRelease`. A assinatura de release não está configurada: o artefato sai sem assinatura.

## Teste no emulador

1. Para abrir o preview (padrão do `android:abrir`), suba-o em **todas as interfaces**: o `npm run preview` escuta só em `[::1]`, que o emulador não alcança.
   ```
   npx vite preview --host 0.0.0.0 --port 4174 --strictPort
   ```
2. Com o emulador ligado (`GoogleTV_Limited_Hardware` ou `GoogleTV_16`): `npm run android:build`, depois `npm run android:abrir`.
3. Meça com `npm run android:medir` (Node ≥ 24, WebSocket nativo; só no build de debug, que expõe o DevTools).

## Cuidados

- **Densidade.** O palco 1920×1080 é escalado para a viewport (`src/domain/escala.ts`). A 320 dpi a viewport é 960×540 e o buffer também; para medir o pior caso (1920×1080): `adb shell wm density 160`. Volta com `adb shell wm density reset`. Dá para trocar com o app aberto: a página não recarrega.
- **Qualidade do buffer.** Com dpr ≥ 2 e ao menos 4 núcleos, o buffer passa a `min(dpr, 1.5)` × o tamanho CSS (TV 4K: 2880×1620). O `GoogleTV_Limited_Hardware` tem 2 núcleos e fica no padrão. `?qualidade=<n>` força o valor (ex.: `?qualidade=1.5` a 320 dpi dá buffer 1440×810).
- **URL pelo `adb`.** O `abrir.sh` põe a URL entre aspas simples: sem isso, o shell do Android corta no `&` e perde os parâmetros seguintes.
- **Teto de 60 FPS.** Os AVDs têm `hw.lcd.vsync=60`. Resultados perto de 60 significam "no teto" e não se comparam com o FPS de um monitor de 100 Hz.
- **Navegador.** O emulador usa o WebView do sistema (Chromium moderno), não o Chromium 52. O alvo antigo é medido no PC (ver `docs/desempenho.md`).
- O `medir.mjs` não usa a seta esquerda de propósito: ela leva o foco ao menu lateral e a tela cai em uma aba fora da prévia.

## Política da Play

A política de spam da Play ("Webviews and Affiliate Spam") proíbe apps cujo propósito principal é "provide a webview of a website without permission from the website owner or administrator". O Read on TV não cai nessa regra: ele empacota o próprio app web (não carrega o site da Agência Brasil) e só lê o RSS público. Usa apenas `WebView`, sem abrir o navegador (TV-WB). Para publicar faltam o AAB (TV-G1), a assinatura de release e as capturas de tela da ficha (TV-G4).

## Resultado de referência

`GoogleTV_Limited_Hardware` (2 núcleos, 1,5 GB de RAM, Android 16), 1920×1080: ~56–57 FPS navegando (teto 60), 0–1 quadro acima de 50 ms, heap JS ~14 MB.
