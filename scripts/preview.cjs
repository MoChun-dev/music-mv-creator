const fs = require('node:fs')
const path = require('node:path')
const { project } = require('./render.cjs')
async function main() {
  const [file, out, time] = process.argv.slice(2)
  if (!file || !out || !time) throw Error('Usage: timeline.json preview.png seconds')
  const p = await project(file)
  if (!(+time >= 0 && +time < p.duration)) throw Error('Time outside timeline')
  const frame = Math.floor(+time * p.fps + 1e-9)
  fs.mkdirSync(path.dirname(out), { recursive: true })
  fs.writeFileSync(out, p.draw(frame).toBuffer('image/png'), { flag: 'wx' })
  console.log(out, 'frame', frame)
}
main().catch((e) => {
  console.error(e.message)
  process.exitCode = 1
})
