# Emulador: app WebView de teste

Mini app Android (um `WebView` em tela cheia) para abrir o Read on TV num emulador de Google TV e medir o FPS com teclas reais. Não faz parte do app: não entra no `dist/` nem nos testes do `npm`.

Funciona sem Gradle: `build.sh` usa `aapt2`, `javac`, `d8` e `apksigner` do SDK.

## Passo a passo

1. Gere o build e suba o preview em **todas as interfaces** (o `npm run preview` escuta só em `[::1]`, que o emulador não alcança):
   ```
   npm run build
   npx vite preview --host 0.0.0.0 --port 4174 --strictPort
   ```
2. Com o emulador ligado, compile e instale o mini app:
   ```
   tools/emulador-webview/build.sh
   ```
3. Abra o app (padrão `http://10.0.2.2:4174/`, o PC visto do emulador):
   ```
   tools/emulador-webview/abrir.sh            # ou: abrir.sh "http://10.0.2.2:4174/?fps=1"
   ```
4. Meça (Node ≥ 24, WebSocket nativo):
   ```
   node tools/emulador-webview/medir.mjs 3    # 3 rodadas de 30 toques de seta, 250 ms entre eles
   ```

## Cuidados

- **Densidade da tela.** O palco do app é desenhado em 1920×1080 e o canvas é escalado para caber na viewport (`src/domain/escala.ts`). Um AVD com densidade 320 dá viewport 960×540, e o app aparece inteiro, mas renderizado em 960×540. Para medir o pior caso (1920×1080): `adb shell wm density 160`. Para voltar: `adb shell wm density reset`.
- **Resize com o app aberto.** Trocar a densidade com o app aberto recria a Activity (o manifesto não declara `density` em `configChanges`) e a página recarrega. Para testar o reescalonamento ao vivo (`src/app/redimensionar.ts`), troque o tamanho: `adb shell wm size 1280x720` (volta com `adb shell wm size reset`).
- **Teto de 60 FPS.** Os AVDs têm `hw.lcd.vsync=60`. Resultados perto de 60 significam "no teto", e não se comparam com o FPS de um monitor de 100 Hz.
- **Navegador.** O emulador usa o WebView do sistema (Chromium moderno), não o Chromium 52. O alvo antigo é medido no PC (ver `docs/desempenho.md`).
- O `medir.mjs` não usa a seta esquerda de propósito: ela leva o foco ao menu lateral e a tela cai em uma aba fora da prévia.
- A depuração do WebView (`setWebContentsDebuggingEnabled`) fica sempre ligada neste app: é só para teste, não publique.

## Resultado de referência

`GoogleTV_Limited_Hardware` (2 núcleos, 1,5 GB de RAM, Android 16, WebView 143), 1920×1080: ~57 FPS navegando (teto 60), 0–1 quadro acima de 50 ms, heap JS 13 MB, processo ~100 MB de PSS.
