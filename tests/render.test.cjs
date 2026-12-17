const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const os = require('node:os')
const { project, validate, effects } = require('../scripts/render.cjs')
const template = require('../assets/timeline-template.json')
const cues = require('../assets/storyboard-template.json')

test('cue table agrees with the demo', () => {
  assert.equal(validate(template), 240)
  assert.deepEqual(
    template.shots.map((s) => [s.at, s.text]),
    cues,
  )
})
test('reject typos, overlapping shots and non-encodable frames', () => {
  for (const patch of [
    { width: 721 },
    { fps: 0 },
    { start: -1 },
    { shots: [] },
    { shots: [{ at: 0, fx: ['toString'] }] },
    {
      shots: [
        { at: 0, fx: [] },
        { at: 0.001, fx: [] },
      ],
    },
    {
      shots: [
        { at: 0, fx: [] },
        { at: 8, fx: [] },
      ],
    },
  ])
    assert.throws(() => validate({ ...template, ...patch }))
})
test('seeking gives the same pixels as sequential playback', async () => {
  const p = await project('assets/timeline-template.json')
  const png = (i) => p.draw(i).toBuffer('image/png')
  const sample = [15, 59, 60, 85, 120, 132, 190]
  const expected = sample.map(png)
  for (let i = 0; i < p.frames; i++) {
    if (sample.includes(i)) assert.deepEqual(png(i), expected[sample.indexOf(i)])
    else p.draw(i)
  }
  assert.deepEqual(expected[1], expected[2]) // fully closed shutter on both cuts
  assert.throws(() => p.draw(240))
})
test('every effect renders and images resolve relative to the project', async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mv-test-'))
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }))
  const file = path.join(dir, 'timeline.json')
  const ids = Object.keys(effects)
  fs.copyFileSync('examples/mini-demo/preview.jpg', path.join(dir, 'still.jpg'))
  const shots = ids.map((id, i) => ({ at: i, fx: [id], text: 'Test', image: 'still.jpg' }))
  fs.writeFileSync(
    file,
    JSON.stringify({ ...template, width: 320, height: 180, shots, duration: shots.length }),
  )
  const p = await project(file)
  for (const shot of shots) assert.equal(p.draw(shot.at * p.fps).data().length, 320 * 180 * 4)
})
test('all local Markdown links resolve inside the distribution', () => {
  const root = path.resolve('.')
  function check(dir) {
    for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
      if (['node_modules', 'build', '.git', '.venv'].includes(item.name)) continue
      const file = path.join(dir, item.name)
      if (item.isDirectory()) check(file)
      else if (item.name.endsWith('.md')) {
        for (const [, link] of fs.readFileSync(file, 'utf8').matchAll(/\]\(([^)\s]+)\)/g)) {
          if (/^https?:|^#/.test(link)) continue
          const dest = path.resolve(dir, link.split('#')[0])
          assert.ok(dest.startsWith(root + path.sep) && fs.existsSync(dest), file + ' -> ' + link)
        }
      }
    }
  }
  check(root)
})
