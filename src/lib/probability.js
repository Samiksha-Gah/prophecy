/**
 * When one outcome changes, redistribute the remainder across others
 * proportionally so the vector sums to 100.
 * @param {number[]} values
 * @param {number} index
 * @param {number} rawNext
 * @returns {number[]}
 */
export function adjustProbabilities(values, index, rawNext) {
  const n = values.length
  if (n === 0) return []
  let next = Math.round(rawNext)
  next = Math.max(0, Math.min(100, next))

  const otherIdx = []
  for (let i = 0; i < n; i++) {
    if (i !== index) otherIdx.push(i)
  }

  const rest = 100 - next
  const out = [...values]
  out[index] = next

  if (otherIdx.length === 0) return out

  const sumOther = otherIdx.reduce((s, i) => s + values[i], 0)

  if (sumOther === 0) {
    const base = Math.floor(rest / otherIdx.length)
    let leftover = rest - base * otherIdx.length
    otherIdx.forEach((i, j) => {
      out[i] = base + (j < leftover ? 1 : 0)
    })
  } else {
    const weights = otherIdx.map((i) => ({ i, w: (values[i] / sumOther) * rest }))
    const floors = weights.map(({ i, w }) => {
      const f = Math.floor(w)
      return { i, f, frac: w - f }
    })
    let assigned = floors.reduce((s, x) => s + x.f, 0)
    let leftover = rest - assigned
    floors.sort((a, b) => b.frac - a.frac)
    for (let k = 0; k < leftover; k++) {
      floors[k % floors.length].f += 1
    }
    floors.forEach(({ i, f }) => {
      out[i] = f
    })
  }

  let total = out.reduce((a, b) => a + b, 0)
  let drift = 100 - total
  if (drift !== 0) {
    const target = otherIdx.length ? otherIdx[otherIdx.length - 1] : index
    out[target] = Math.max(0, out[target] + drift)
    total = out.reduce((a, b) => a + b, 0)
    drift = 100 - total
    if (drift !== 0) out[index] = Math.max(0, Math.min(100, out[index] + drift))
  }

  return out
}
