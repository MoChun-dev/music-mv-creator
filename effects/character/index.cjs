// A graphic eye with fixed corners. Clip a round iris under moving eyelids.
exports.blink = (c, { unit, local, colors: [ink, paper, hot, cool] }, when = 0.84) => {
  const dt = local - when
  const open = Math.min(1, Math.max(0, (Math.abs(dt) - 0.028) / (dt < 0 ? 0.11 : 0.17)))
  c.scale(unit, unit)
  const lid = 72 * (1 - open)
  c.beginPath()
  c.moveTo(-275, 0)
  c.quadraticCurveTo(0, lid - 248 * open, 275, 0)
  c.quadraticCurveTo(0, lid + 248 * open, -275, 0)
  c.fillStyle = paper
  c.fill()
  c.strokeStyle = paper
  c.lineWidth = 10
  c.stroke()
  c.clip()
  for (const [r, color, x, y] of [
    [129, ink, 0, 0],
    [113, hot, 0, 0],
    [57, ink, 0, 0],
    [16, cool, 38, -42],
  ]) {
    c.fillStyle = color
    c.beginPath()
    c.arc(x, y, r, 0, Math.PI * 2)
    c.fill()
  }
}

// A separate pair of graphic wings. The wrist leads, the tips lag.
exports.wings = (c, { unit, t, colors: [, paper, , cool] }) => {
  const a = Math.PI * t * 1.5
  const wrist = -100 - 84 * Math.sin(a)
  const tip = 45 - 158 * Math.sin(a - 0.58)
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side * unit, unit)
    c.beginPath()
    c.moveTo(26, 24)
    c.quadraticCurveTo(150, 22, 245, wrist)
    c.quadraticCurveTo(392, wrist + 14, 532, tip)
    const ends = [
      [394, tip * 0.74 + 53],
      [258, tip * 0.45 + 92],
      [126, tip * 0.18 + 112],
      [26, 24],
    ]
    for (const [x, y] of ends) c.quadraticCurveTo(x + 64, y - 110, x, y)
    c.fillStyle = paper
    c.fill()
    c.clip()
    c.strokeStyle = cool
    c.lineWidth = 8
    for (const [x, y] of ends.slice(0, 3)) {
      c.beginPath()
      c.moveTo(245, wrist)
      c.quadraticCurveTo(x, wrist + 92, x, y)
      c.stroke()
    }
    c.restore()
  }
}
