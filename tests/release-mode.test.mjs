import {test} from 'node:test';
import assert from 'node:assert/strict';
import {LIVE_SALES_ENABLED,LIVE_SECTIONS,resolveScreen,canEnableLiveSales} from '../src/release-mode.mjs';
test('ninguna venta compartida se activa sin despliegue real',()=>{
 assert.equal(LIVE_SALES_ENABLED,false);
 for(const section of LIVE_SECTIONS)assert.deepEqual(resolveScreen(section),{section,panel:null});
});
test('en el futuro el mismo menú dirigirá los módulos a Firebase sin perder administración',()=>{
 for(const section of LIVE_SECTIONS)
  assert.deepEqual(resolveScreen(section,{live:true}),{section:'cloud',panel:section});
 assert.deepEqual(resolveScreen('admin',{live:true}),{section:'admin',panel:null});
 assert.deepEqual(resolveScreen('cloud',{live:true}),{section:'cloud',panel:null});
});
test('requiere servidor, reglas, respaldos y prueba compartida para habilitar ventas',()=>{
 assert.equal(canEnableLiveSales({backendDeployed:true,rulesDeployed:true}),false);
 assert.equal(canEnableLiveSales({
  backendDeployed:true,rulesDeployed:true,backupVerified:true,sharedOrdersTested:true
 }),true);
});
