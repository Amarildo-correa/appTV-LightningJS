// Mede FPS no app aberto no emulador: teclas reais (adb input keyevent) + quadros via requestAnimationFrame.
// Uso: node android/tools/medir.mjs [rodadas=3]
// Pré-requisitos: app aberto (abrir.sh) e, se abriu o preview, ele no ar (README). Node >= 24 (WebSocket nativo).
import { execSync } from 'node:child_process'

const PORTA = 9444
const RODADAS = Number(process.argv[2] ?? 3)
// DPAD: 22 direita, 20 baixo, 19 cima (sem esquerda, para não cair no menu lateral)
const TECLAS = [22, 22, 22, 20, 22, 22, 20, 19, 22, 22]
const pausa = (ms) => new Promise((r) => setTimeout(r, ms))

const sh = (cmd) => execSync(cmd, { encoding: 'utf8' })
const socket = sh('adb shell "cat /proc/net/unix | grep -ao \'webview_devtools_remote_[0-9]*\'"')
  .split('\n')[0]
  .trim()
if (!socket) throw new Error('Nenhum WebView depurável: abra o app antes (abrir.sh).')
sh(`adb forward tcp:${PORTA} localabstract:${socket}`)

const alvos = await (await fetch(`http://127.0.0.1:${PORTA}/json`)).json()
const ws = new WebSocket(alvos.find((t) => t.type === 'page').webSocketDebuggerUrl)
await new Promise((r) => (ws.onopen = r))
let id = 0
const pendentes = new Map()
ws.onmessage = (m) => {
  const d = JSON.parse(m.data)
  if (pendentes.has(d.id)) pendentes.get(d.id)(d)
}
const avaliar = (expression) =>
  new Promise((resolve) => {
    pendentes.set(++id, (d) => resolve(d.result?.result?.value ?? JSON.stringify(d)))
    ws.send(
      JSON.stringify({
        id,
        method: 'Runtime.evaluate',
        params: { expression, returnByValue: true },
      })
    )
  })

console.log(
  'INFO',
  await avaliar(
    'JSON.stringify({href:location.href,largura:innerWidth,altura:innerHeight,dpr:devicePixelRatio,heapMB:Math.round(performance.memory.usedJSHeapSize/1048576)})'
  )
)

const estatisticas =
  'function s(a){var x=a.slice(1).sort(function(p,q){return p-q});var t=0;x.forEach(function(v){t+=v});return {quadros:x.length,fps:+(1000/(t/x.length)).toFixed(1),p95ms:+x[Math.floor(x.length*.95)].toFixed(1),piorMs:+x[x.length-1].toFixed(1),acima50ms:x.filter(function(v){return v>50}).length,acima100ms:x.filter(function(v){return v>100}).length}}'

for (let rodada = 1; rodada <= RODADAS; rodada++) {
  await avaliar(
    '(function(){window.__f=[];window.__run=true;var l=performance.now();(function t(n){if(window.__run){window.__f.push(n-l);l=n;requestAnimationFrame(t)}})(l)})()'
  )
  await pausa(2000)
  await avaliar('window.__parado=window.__f.slice();window.__f.length=0')
  const seq = []
  for (let i = 0; i < 3; i++) for (const k of TECLAS) seq.push(`input keyevent ${k}; sleep 0.25`)
  sh(`adb shell "${seq.join('; ')}"`)
  await pausa(500)
  await avaliar('window.__run=false')
  console.log(
    `RODADA ${rodada}`,
    await avaliar(
      `(function(){${estatisticas};return JSON.stringify({parado:s(window.__parado),navegando:s(window.__f)})})()`
    )
  )
}
ws.close()
