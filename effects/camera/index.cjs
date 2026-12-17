// Push in about an optional point, measured in canvas pixels from the centre.
exports.push = (c, { progress }, x = 0, y = 0) => {
  const z = 1 + 0.15 * (1 - (1 - progress) ** 3)
  c.translate(x, y)
  c.scale(z, z)
  c.translate(-x, -y)
}
