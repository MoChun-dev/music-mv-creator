// A local polarity reversal at the cut, limited to a narrow band.
exports.negative = (c, { w, h, local }) => {
  if (local >= 0.1) return
  c.globalCompositeOperation = 'difference'
  c.fillStyle = '#ffffff'
  c.fillRect(-w / 2, h * (-0.24 + 2 * local), w, 0.18 * h)
}
