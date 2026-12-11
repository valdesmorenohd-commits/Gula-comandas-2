// Interruptor de publicación: NO activar sin despliegue y pruebas de datos reales.
// Mientras false, la interfaz actual conserva la demostración local y no migra pedidos.
export const LIVE_SALES_ENABLED = false;
export const LIVE_SECTIONS = Object.freeze([
 'new','history','products','clients','inventory','cash','reports'
]);
export function resolveScreen(section,{live=LIVE_SALES_ENABLED}={}){
 if(live&&LIVE_SECTIONS.includes(section))return {section:'cloud',panel:section};
 return {section,panel:null};
}
export function canEnableLiveSales({backendDeployed=false,rulesDeployed=false,
 backupVerified=false,sharedOrdersTested=false}={}){
 return backendDeployed&&rulesDeployed&&backupVerified&&sharedOrdersTested;
}
