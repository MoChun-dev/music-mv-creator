const fs = require('node:fs')
const path = require('node:path')
const { project } = require('../../scripts/render.cjs')
const { encode } = require('../../scripts/export.cjs')
const { sheet } = require('../../scripts/contact-sheet.cjs')

// Original 4-bar synth phrase. All voices share the animation's beat clock.
function synth(seconds, bpm) {
  const rate = 48000,
    n = Math.round(rate * seconds)
  const wav = Buffer.alloc(44 + 2 * n)
  wav.write('RIFF')
  wav.writeUInt32LE(wav.length - 8, 4)
  wav.write('WAVEfmt ', 8)
  wav.writeUInt32LE(16, 16)
  wav.writeUInt16LE(1, 20)
  wav.writeUInt16LE(1, 22)
  wav.writeUInt32LE(rate, 24)
  wav.writeUInt32LE(2 * rate, 28)
  wav.writeUInt16LE(2, 32)
  wav.writeUInt16LE(16, 34)
  wav.write('data', 36)
  wav.writeUInt32LE(2 * n, 40)
  const sin = (x) => Math.sin(2 * Math.PI * x)
  let seed = 312
  for (let i = 0; i < n; i++) {
    const t = i / rate,
      beat = (t * bpm) / 60,
      step = Math.floor(beat * 2)
    const u = ((beat % 1) * 60) / bpm,
      v = ((beat % 0.5) * 60) / bpm
    const root = [110, 87.307, 130.813, 97.999][Math.floor(beat / 4) % 4]
    const f = root * [2, 3, 4, 6, 3, 4, 2, 3][step % 8]
    seed = (seed * 16807) % 2147483647
    const noise = seed / 1073741824 - 1
    const kick = 0.61 * sin(51 * u + 2.8 * (1 - Math.exp(-38 * u))) * Math.exp(-13 * u)
    const bass = 0.24 * sin((root * u) / 2) * Math.exp(-4 * u)
    const hat = 0.13 * noise * Math.exp(-80 * v)
    const bell = 0.19 * (sin(f * v) + 0.35 * sin(2.01 * f * v)) * Math.exp(-10 * v)
    const fade = Math.min(1, (seconds - t) * 4)
    wav.writeInt16LE(Math.round((kick + bass + hat + bell) * fade * 24500), 44 + i * 2)
  }
  return wav
}
async function main() {
  fs.mkdirSync('build', { recursive: true })
  const dir = fs.mkdtempSync(path.join('build', 'demo-'))
  const config = require('../../assets/timeline-template.json')
  config.audio = 'music.wav'
  const file = path.join(dir, 'timeline.json'),
    out = path.join(dir, 'demo.mp4')
  fs.writeFileSync(path.join(dir, config.audio), synth(config.duration, config.bpm))
  fs.writeFileSync(file, JSON.stringify(config, null, 2))
  await encode(await project(file), out)
  await sheet(out, path.join(dir, 'sheet.jpg'), 0.5, 8, 1)
  console.log('Project:', path.resolve(dir))
}
main().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
