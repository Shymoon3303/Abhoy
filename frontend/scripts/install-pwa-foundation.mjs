import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const marker='<!-- ABHOY_PWA_FOUNDATION -->';
const head=`${marker}\n    <link rel="manifest" href="/manifest.webmanifest" />\n    <meta name="theme-color" content="#075985" />\n    <link rel="apple-touch-icon" href="/pwa/icon-192.png" />`;
const script='<script type="module" src="/src/pwa/register.js"></script>';
export function patchIndex(source){
  if(source.includes(marker)){
    if(!source.includes('href="/manifest.webmanifest"')||!source.includes(script)||!source.includes('href="/pwa/icon-192.png"')) throw new Error('Partial PWA installation; review index.html.');
    return source;
  }
  if(/rel\s*=\s*['"]manifest['"]|name\s*=\s*['"]theme-color['"]|rel\s*=\s*['"]apple-touch-icon['"]|\/src\/pwa\/register\.js/i.test(source)) throw new Error('Existing PWA metadata detected; review index.html.');
  if((source.match(/<\/head>/gi)||[]).length!==1||(source.match(/<\/body>/gi)||[]).length!==1||!/<script\b[^>]*type=["']module["']/i.test(source)) throw new Error('Unexpected index.html structure; no changes made.');
  const nl=source.includes('\r\n')?'\r\n':'\n';
  return source.replace(/<\/head>/i,`    ${head.replaceAll('\n',nl)}${nl}  </head>`).replace(/<\/body>/i,`    ${script}${nl}  </body>`);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
  const root=fileURLToPath(new URL('../',import.meta.url));
  const required=['public/manifest.webmanifest','public/abhoy-sw.js','public/pwa/offline-v1.html','public/pwa/icon-192.png','public/pwa/icon-512.png','src/pwa/register.js','src/pwa/status.css'];
  if(!required.every(path=>existsSync(resolve(root,path)))) throw new Error('PWA package incomplete; no changes made.');
  const path=resolve(root,'index.html');const original=readFileSync(path,'utf8');const next=patchIndex(original);
  if(next!==original)writeFileSync(path,next,'utf8');
  console.log(next===original?'PWA metadata already installed.':'PWA metadata installed. React routes unchanged.');
}
