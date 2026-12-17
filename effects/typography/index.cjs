exports.title = (c, { shot, w, h, unit, local, colors: [, paper] }) => {
  if (!shot.text) return
  const centre = shot.center === true
  c.translate(0, (centre ? 0 : h * 0.365) + 28 * unit * Math.exp(-13 * local))
  c.font = '900 ' + (centre ? 160 : 76) * unit + 'px sans-serif'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  const scale = Math.min(1, (w * 0.84) / Math.max(1, c.measureText(shot.text).width))
  c.scale(scale, scale)
  c.fillStyle = paper
  c.fillText(shot.text, 0, 0)
}
