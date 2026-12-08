/**
 * OK com retorno visual para telas sem long press (padrão de toda tela nova, ver
 * docs/design-system.md "Press do OK"): o keydown liga `okApertado` (a tela repassa como
 * `pressionado` ao item em foco) e a ação roda no keyup. Repetições do OK são ignoradas.
 * Uso, no `input` da tela: `enter(e) { return apertarOk(this, () => this.agir(), e) }`.
 * A tela precisa ter `okApertado: false` no estado. O Inicio tem a própria versão, com
 * long press e zonas (`apertarOk`/`soltarOk` em pages/Inicio.ts).
 */
export const apertarOk = (
  pagina: { okApertado: boolean },
  agir: () => void,
  e?: KeyboardEvent
): (() => void) => {
  const soltar = () => {
    if (!pagina.okApertado) return
    pagina.okApertado = false
    agir()
  }
  if (!(e && e.repeat === true)) pagina.okApertado = true
  return soltar
}
