const fs = require('node:fs')
const path = require('node:path')
const { execFileSync } = require('node:child_process')
const { createCanvas, loadImage } = require('@napi-rs/canvas')
async function sheet(file, out, start, end, step) {
  const count = Math.ceil((end - start) / step - 1e-9)
  if (!(start >= 0 && end > start && step > 0 && count >= 1 && count <= 100))
    throw Error('Usage: video.mp4 sheet.jpg start end step (1–100 samples)')
  const cols = Math.min(count, 4)
  const canvas = createCanvas(328 * cols + 8, 214 * Math.ceil(count / cols) + 8)
  const c = canvas.getContext('2d')
  c.fillStyle = '#11111a'
  c.fillRect(0, 0, canvas.width, canvas.height)
  c.font = '14px monospace'
  c.fillStyle = '#f5f4ed'
  for (let i = 0; i < count; i++) {
    const t = start + i * step,
      x = 8 + (i % cols) * 328,
      y = 8 + Math.floor(i / cols) * 214
    const png = execFileSync('ffmpeg', [
      '-v',
      'error',
      '-ss',
      t.toFixed(6),
      '-i',
      path.resolve(file),
      '-frames:v',
      '1',
      '-vf',
      'scale=320:180:force_original_aspect_ratio=decrease,pad=320:180:(ow-iw)/2:(oh-ih)/2',
      '-c:v',
      'png',
      '-f',
      'image2pipe',
      'pipe:1',
    ])
    if (!png.length) throw Error('No frame at ' + t + 's')
    c.drawImage(await loadImage(png), x, y)
    c.fillText(t.toFixed(3) + ' s', x + 3, y + 199)
  }
  fs.mkdirSync(path.dirname(out), { recursive: true })
  fs.writeFileSync(out, canvas.toBuffer('image/jpeg', 92), { flag: 'wx' })
}
module.exports = { sheet }
if (require.main === module) {
  const [file, out, ...args] = process.argv.slice(2)
  sheet(file, out, ...args.map(Number)).catch((e) => {
    console.error(e.message)
    process.exitCode = 1
  })
}
