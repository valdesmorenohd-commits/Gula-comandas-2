// Genera la publicación de producción conservando la rama de pruebas.
import {readFileSync,writeFileSync,mkdirSync,readdirSync,copyFileSync,existsSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>readFileSync(resolve(root,p),'utf8');
assert.ok(process.argv.includes('--confirmar-inicio'),'Confirma previamente respaldo, limpieza de ventas y verificación de backend.');
const project='gula-comandas-2-0-pruebas';
assert.equal(JSON.parse(read('.firebaserc')).projects.default,project);
const config=JSON.parse(read('firebase.json'));
assert.equal(config.hosting?.public,'public','Se requiere Hosting configurado con public.');
function replaceOnce(s,from,to){
 assert.equal(s.split(from).length,2,'No coincide el código esperado: '+from.slice(0,80));
 return s.replace(from,to);
}
let html=read('index.html');
html=replaceOnce(html,'<title>Gula Comandas 2.0 · Pruebas</title>','<title>Gula Comandas 2.0</title>');
html=replaceOnce(html,'<small>Comandas 2.0 · Pruebas</small>','<small>Comandas 2.0</small>');
html=replaceOnce(html,'<div class="notice">ENTORNO DE PRUEBAS · Datos compartidos en Firebase · No registrar ventas reales</div>','');
html=replaceOnce(html,'Ingresa con tu usuario de Firebase del proyecto de pruebas.','Ingresa con tu cuenta de Gula.');
html=replaceOnce(html,'Entorno compartido de pruebas. No modifica ni migra las comandas de demostración.','Datos compartidos en Firebase.');
html=replaceOnce(html,'Personalización de la demostración','Personalización');
html=replaceOnce(html,'Logo de prueba (opcional)','Logo (opcional)');
html=replaceOnce(html,'const SHARED_TEST_UI=true;','const SHARED_TEST_UI=false;');
html=replaceOnce(html,'<div class="panel"><h2>Preparación de sincronización</h2>','<div class="panel" style="display:none"><h2>Preparación de sincronización</h2>');
html=replaceOnce(html,'<div class="panel"><h2>Usuarios y permisos</h2><p class="muted sub"><strong>Simulación','<div class="panel" style="display:none"><h2>Usuarios y permisos</h2><p class="muted sub"><strong>Simulación');
const release=replaceOnce(read('src/release-mode.mjs'),'export const LIVE_SALES_ENABLED = false;','export const LIVE_SALES_ENABLED = true;');
const files=new Map([['index.html',html],['functions/access-policy.mjs',read('functions/access-policy.mjs')]]);
for(const f of readdirSync(resolve(root,'src'),{withFileTypes:true})){
 if(f.isFile()&&f.name.endsWith('.mjs'))files.set('src/'+f.name,f.name==='release-mode.mjs'?release:read('src/'+f.name));
}
for(const [p,content] of files){
 for(const match of content.matchAll(/(?:from\s*|import\s*)['"]([.][.\\/][^'"]+)['"]/g)){
  const dest=resolve(root,'public',dirname(p),match[1]);
  assert.ok([...files.keys()].some(x=>resolve(root,'public',x)===dest),'Falta dependencia local: '+match[1]+' en '+p);
 }
}
for(const [p,content] of files){
 const dest=resolve(root,'public',p);
 mkdirSync(dirname(dest),{recursive:true});
 writeFileSync(dest,content,'utf8');
}
console.log('Hosting de producción preparado. '+files.size+' archivos actualizados. No se ha modificado Firestore.');
