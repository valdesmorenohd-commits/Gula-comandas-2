import {readFileSync,existsSync} from 'node:fs';
import assert from 'node:assert/strict';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const pkg=JSON.parse(read('functions/package.json'));
const firebase=JSON.parse(read('firebase.json'));
const aliases=JSON.parse(read('.firebaserc'));
assert.equal(aliases.projects.default,'gula-comandas-2-0-pruebas','Proyecto Firebase distinto al acordado');
assert.equal(pkg.type,'module','El backend debe usar ESM');
assert.equal(String(pkg.engines?.node),'22','Firebase Functions debe usar Node.js 22; Node.js 20 ya no se despliega');
assert.equal(pkg.main,'index.mjs','La entrada de Functions no coincide');
assert.ok(firebase.firestore?.rules==='firebase/firestore.rules','Las reglas tienen otra ubicación');
assert.ok(firebase.functions?.some(x=>x.source==='functions'&&x.codebase==='ventas'),'Código de ventas no configurado');
assert.ok(existsSync(new URL('../functions/access-policy.mjs',import.meta.url)),'No se empaquetó la política');
const fn=read('functions/index.mjs');
const client=read('src/cloud-sales.mjs');
const rules=read('firebase/firestore.rules');
const expected=['createSaleOrder','editSaleOrder','recordSalePayment','adjustSaleInventory',
 'cancelSaleOrder','closeSaleOrder','reopenSaleOrder','recordSaleRefund',
 'recordCashMovement','previewCashDay','closeCashDay','checkSaleOperation'];
for(const name of expected){
 assert.ok(new RegExp('export const '+name+'\\s*=').test(fn),'Falta función '+name);
 assert.ok(client.includes("'"+name+"'"),'Falta cliente para '+name);
}
assert.ok(rules.includes('match /businesses/{businessId}'),'Reglas sin negocio');
assert.ok(rules.includes('hasPermission'),'Reglas sin permisos por usuario');
assert.ok(!/allow read, write:\s*if true/.test(rules),'Reglas públicas peligrosas');
const release=read('src/release-mode.mjs');
assert.ok(/export const LIVE_SALES_ENABLED = false;/.test(release),
 'No desplegar desde esta rama con ventas reales activas sin auditoría y aprobación');
const html=read('index.html');
assert.ok(html.includes('DEMO LOCAL'),'La página actual todavía contiene datos de prueba: no publicarla como aplicación de ventas');
assert.ok(html.includes('id="cloudWorkspace"'),'Falta la interfaz de ventas compartidas');
console.log('Preflight Firebase: configuración del proyecto, '+expected.length+' operaciones, permisos y backend: OK');
console.log('BLOQUEO PREVISTO: el frontend todavía tiene DEMO LOCAL; solo se autoriza preparar backend y reglas, no publicar ventas reales.');
