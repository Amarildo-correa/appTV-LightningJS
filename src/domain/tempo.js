/**
 * Tempo relativo da linha de apoio (docs/spec.md §4):
 * `agora` (< 1 min), `há N min` (< 60 min), `há N h` (< 24 h), `ontem` (< 48 h), depois `dd/mm`.
 * Data inválida ou no futuro → texto vazio.
 *
 * @param {number} instante - data da matéria em ms (epoch)
 * @param {number} [agora] - instante de referência em ms
 * @returns {string}
 */
export function tempoRelativo(instante, agora = Date.now()) {
  const min = Math.round((agora - instante) / 60000)
  if (!isFinite(min) || min < 0) return ''
  if (min < 1) return 'agora'
  if (min < 60) return `há ${min} min`
  const h = Math.floor(min / 60)
  if (h < 24) return `há ${h} h`
  if (h < 48) return 'ontem'
  // Montado à mão: toLocaleDateString com opções varia entre navegadores antigos de TV.
  const d = new Date(instante)
  return `${doisDigitos(d.getDate())}/${doisDigitos(d.getMonth() + 1)}`
}

/** @param {number} n */
const doisDigitos = (n) => (n < 10 ? '0' + n : String(n))
