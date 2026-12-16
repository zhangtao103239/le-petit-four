// 把 dist 打包成单个可直接双击打开的 HTML（也便于上传到任意静态托管）
import fs from 'fs';
import path from 'path';

const dist = path.resolve('dist');
let html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
const m = html.match(/<script type="module"[^>]*src="\.?\/?(assets\/[^"]+)"[^>]*><\/script>/);
if (!m) {
  console.error('无法在 dist/index.html 中找到入口脚本');
  process.exit(1);
}
const jsFile = path.join(dist, m[1].replace(/^\.?\//, ''));
const js = fs.readFileSync(jsFile, 'utf8').replace(/<\/script>/g, '<\\/script>');
html = html.replace(m[0], () => `<script type="module">\n${js}\n</script>`);
fs.mkdirSync('standalone', { recursive: true });
const out = path.join('standalone', 'le-petit-four.html');
fs.writeFileSync(out, html);
console.log('written', out, (fs.statSync(out).size / 1024 / 1024).toFixed(2) + ' MB');
