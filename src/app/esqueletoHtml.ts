/**
 * Esqueletos estáticos do `index.html`: `#esqueleto` (Início) e `#esqueleto-materia`
 * (matéria aberta direto); um script inline mostra o da rota. Cobrem a tela enquanto o
 * bundle JS baixa e saem quando a primeira página do Blits fica pronta, depois de dois
 * quadros, para o canvas já ter desenhado por baixo (sem piscar o fundo vazio). As duas
 * páginas chamam `tirarEsqueletoHtml`.
 */

const IDS = ['esqueleto', 'esqueleto-materia']

/** O esqueleto do Início estava à vista quando o app abriu (lido uma vez, no carregamento). */
export const esqueletoHtmlAberto = (() => {
  if (typeof document === 'undefined') return false
  const el = document.getElementById('esqueleto')
  return el !== null && el.style.display !== 'none'
})()

export function tirarEsqueletoHtml(): void {
  const els: HTMLElement[] = []
  for (let i = 0; i < IDS.length; i++) {
    const el = document.getElementById(IDS[i])
    if (el) els.push(el)
  }
  if (els.length === 0) return
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      for (let i = 0; i < els.length; i++) {
        const el = els[i]
        if (el.parentNode) el.parentNode.removeChild(el)
      }
    })
  })
}
