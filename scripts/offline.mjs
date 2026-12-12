// Run after the static build. Keep everything needed for a presentation in one file.
import { readFileSync, readdirSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const dist = 'dist';
const read = name => readFileSync(join(dist,name),'utf8');
let html = read('index.html');
const jsPath = html.match(/src="\/(assets\/[^"]+\.js)"/)?.[1];
const cssPath = html.match(/href="\/(assets\/[^"]+\.css)"/)?.[1];
if (!jsPath || !cssPath) throw Error('Build the demo first.');
let js = read(jsPath);
let css = read(cssPath);
for (const name of readdirSync(dist).filter(n=>n.endsWith('.jpg'))) {
  const uri = 'data:image/jpeg;base64,' + readFileSync(join(dist,name)).toString('base64');
  // Leave the Tailwind class containing a literal image path intact.
  css = css.replaceAll('url(/'+name+')', 'url('+uri+')');
  if(name !== 'homeschool.jpg') js = js.replaceAll('/'+name, uri);
}
if (/<\/script/i.test(js) || /url\(\/.+?\.jpg\)/.test(css) || /supabase\.co/.test(js)) {
  throw Error('Unexpected external reference in the standalone demo.');
}
html = html.replace(/<link\b[^>]*>/g, '')
  .replace(/<script type="module"[^>]*><\/script>/, () => '<style>'+css+'</style>\n<script type="module">'+js+'</script>');
mkdirSync('artifact-dist',{recursive:true});
writeFileSync('artifact-dist/Brightmind.html',html);
