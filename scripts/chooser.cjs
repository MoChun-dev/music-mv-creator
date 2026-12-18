// 构建只依赖 Node 内置模块。用户选择留在本机，直到本人点击发送。
const fs = require('node:fs');
const path = require('node:path');
const styles = require('../references/styles.js');
const [, , out, start = 'home', tool = ''] = process.argv;
const modes = ['home', 'general', 'beat', 'reference', 'free'];
if (!out || !modes.includes(start) || !['', 'blender', 'other'].includes(tool)) throw Error('node scripts/chooser.cjs <output.html> [home|general|beat|reference|free] [blender|other]');
const root = path.resolve(__dirname, '../assets');
const template = fs.readFileSync(path.join(root, 'chooser.html'), 'utf8');
const previews = path.join(root, 'previews');
const images = {};
for (const name of fs.readdirSync(previews).sort()) {
  if (!/^[a-z0-9]+\.jpg$/.test(name)) continue;
  images[name.slice(0,-4)] = 'data:image/jpeg;base64,' + fs.readFileSync(path.join(previews, name)).toString('base64');
}
if (Object.keys(images).length !== Object.keys(styles).length ||
    !Object.keys(styles).every(key => images[key] && styles[key].prompt?.trim() && styles[key].name?.trim()) ||
    !template.includes('/*PREVIEWS*/{}') || !template.includes('/*STYLES*/musicMvStyles')) throw Error('请核对示意图、画风提示词和模板标记');
const html = template.slice(template.indexOf('<div id="music-mv-pick"')).replace('/*PREVIEWS*/{}', () => JSON.stringify(images))
                     .replace('/*STYLES*/musicMvStyles', () => JSON.stringify(styles).replaceAll('<', '\\u003c'))
                     .replace("/*TOOL*/''", JSON.stringify(tool))
                     .replace('/*START*/-1', String(modes.indexOf(start)-1));
const bytes = Buffer.byteLength(html);
if (bytes >= 1000000) throw Error('请压缩预览图');
const target = path.resolve(out);
if (target === path.join(root, 'chooser.html')) throw Error('请另选输出文件，保留原始模板');
fs.mkdirSync(path.dirname(target), {recursive:true});
fs.writeFileSync(target, html);
console.log(target, bytes);
