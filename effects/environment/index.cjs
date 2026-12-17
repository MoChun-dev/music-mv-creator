exports.rain = (c, { w, h, t, unit, colors: [, paper, , cool] }) => {
  for (let i = 1; i <= 180; i++) {
    const d = ((i % 7) + 1) / 7
    const y = (((t * (0.5 + d) + i * 0.3791) % 1) - 0.5) * h * 1.25
    const x = (((i * 0.6137) % 1) - 0.5) * w * 1.5 - 0.19 * y
    c.strokeStyle = i % 3 ? cool : paper
    c.globalAlpha = d * 0.75
    c.lineWidth = unit * (1 + 2 * d)
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(x - 10 * unit * d, y + 53 * unit * d)
    c.stroke()
  }
}
exports.ripples = (c, { w, h, beat, unit, colors: [, paper] }) => {
  for (let i = 0; i < 5; i++) {
    const d = ((beat + i) % 5) / 5
    c.strokeStyle = paper
    c.globalAlpha = (1 - d) ** 2
    c.lineWidth = unit * 3
    c.beginPath()
    c.ellipse(0, 0.23 * h, d * w * 0.6, d * h * 0.16, 0, 0, 2 * Math.PI)
    c.stroke()
  }
}
