// A single damped hit. Delay the peak by moving the shot boundary.
exports.hit = (c, { local, unit }) => {
  const kick = Math.exp(-17 * local) * Math.cos(32 * local)
  c.translate(0, -12 * unit * kick)
  c.scale(1 + 0.14 * kick, 1 + 0.14 * kick)
}
