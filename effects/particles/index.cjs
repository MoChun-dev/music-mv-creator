// Index-based samples keep scrubbing and sequential playback identical.
const rand = (n) => (((Math.sin(n * 72.413) * 3921.831) % 1) + 1) % 1
exports.dust = (c, { t, w, h, unit, colors: [, paper, , cool] }) => {
  for (let i = 0; i < 190; i++) {
    const r = (0.65 + rand(i + 500) ** 4 * 3) * unit
    c.fillStyle = i % 5 ? paper : cool
    c.globalAlpha = 0.4 + 0.36 * Math.sin(i * 23 + t * 3)
    const y = (rand(i + 73) + 1 - ((((t * r) / h) * 9) % 1)) % 1
    c.fillRect((rand(i) - 0.5) * w, (y - 0.5) * h, r, r)
  }
}
