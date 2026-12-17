// Pair exit on shot A with enter on shot B. Same colour on both sides.
function shutter(c, { w, h, colors: [, , , cool] }, distance) {
  if (distance >= 0.28) return
  const f = 1 - (distance / 0.28) ** 2
  c.fillStyle = cool
  c.fillRect(-w / 2, -h / 2, w, Math.ceil((f * h) / 2))
  c.fillRect(-w / 2, h / 2, w, -Math.ceil((f * h) / 2))
}
exports.exit = (c, s) => shutter(c, s, s.remaining)
exports.enter = (c, s) => shutter(c, s, s.local)
