/**
 * Esqueleto estático do `index.html` (div `#esqueleto`): cobre a tela enquanto o bundle JS
 * baixa. Sai quando a primeira página do Blits fica pronta, depois de dois quadros, para o
 * canvas já ter desenhado por baixo (sem piscar o fundo vazio). As duas páginas chamam
 * `tirarEsqueletoHtml`: a primeira rota pode ser a matéria (deep link do Android).
 */

/** O esqueleto do HTML estava na tela quando o app abriu (lido uma vez, no carregamento). */
export const esqueletoHtmlAberto =
  typeof document !== 'undefined' && document.getElementById('esqueleto') !== null

export function tirarEsqueletoHtml(): void {
  const el = document.getElementById('esqueleto')
  if (!el) return
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      if (el.parentNode) el.parentNode.removeChild(el)
    })
  })
}
