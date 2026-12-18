# Publicación de Gula Comandas 2.0 — Secuencia segura

**Proyecto Firebase previsto:** `gula-comandas-2-0-pruebas` (verificar en consola antes de ejecutar).
**Rama:** `ventas-firebase-mvp`. El sitio GitHub Pages actual **todavía es una demostración local**.

## Antes de desplegar

1. En [Firebase Console](https://console.firebase.google.com/project/gula-comandas-2-0-pruebas/overview), verificar que **ese proyecto** está en **Blaze / pago por uso**, no solo que se haya liquidado una cuenta pendiente. No añadir tarjetas ni datos de pago al repositorio o al chat.
2. Confirmar que Firebase Authentication tiene las cuentas correctas y que el administrador principal tiene membresía activa en `businesses/gula/members/<UID>`. No crear un segundo administrador por accidente. Comprobar a Felipe como usuario propio.
3. Verificar el contenido y los datos actuales de Firestore. **Exportar o respaldar los datos actuales** antes de modificar reglas o backend. Las reglas desplegadas desde la CLI sustituyen las anteriores de Firebase Console.
4. Configurar presupuesto y alertas en Google Cloud; las alertas por sí solas **no bloquean cargos**.
5. Completar las pruebas de GitHub Actions y ejecutar `node scripts/preflight-firebase.mjs`. La salida de preflight advierte deliberadamente que el frontend sigue teniendo demo.

## Vía de despliegue desde GitHub, sin computador local

La rama incluye el workflow **`.github/workflows/desplegar-backend-firebase.yml`**, que **no se ejecuta automáticamente** y no publica la demostración web.

Para permitirle acceder a Google Cloud primero hay que configurar **Workload Identity Federation (OIDC)** y una cuenta de servicio con permisos mínimos de despliegue. Son necesarias estas variables de GitHub Actions:

- `GULA_GCP_WORKLOAD_IDENTITY_PROVIDER`: identificador completo del proveedor OIDC autorizado en Google Cloud.
- `GULA_GCP_DEPLOY_SERVICE_ACCOUNT`: correo de la cuenta de servicio limitada al despliegue.

No guardar claves JSON privadas ni tokens en el repositorio ni enviarlos por chat. Restringir la identidad a **este repositorio y a la rama exacta** de despliegue; revisar permisos en IAM antes de publicar. El workflow pide escribir el ID exacto del proyecto, aceptar explícitamente el despliegue y atravesar el entorno protegido `firebase-backend-gula` con aprobación humana.

**Estado de conexión:** todavía no hay autorización Firebase/Google Cloud conectada a esta conversación, y aún no se han configurado esas variables ni verificado el acceso IAM. El workflow está preparado pero NO desplegado y GitHub puede requerir que el archivo exista primero en la rama por defecto para permitir ejecutarlo desde Actions. No iniciar un despliegue con una identidad desconocida.

## Despliegue inicial solo del backend — desde un PC autorizado

No ejecutar hasta verificar lo anterior y aprobar el cambio de reglas.

```powershell
git clone https://github.com/valdesmorenohd-commits/Gula-comandas-2.git
cd Gula-comandas-2
git checkout ventas-firebase-mvp
node scripts/preflight-firebase.mjs
npx firebase-tools@15.7.0 login
npx firebase-tools@15.7.0 use gula-comandas-2-0-pruebas
npx firebase-tools@15.7.0 deploy --only firestore:rules --project gula-comandas-2-0-pruebas
npx firebase-tools@15.7.0 deploy --only functions:ventas --project gula-comandas-2-0-pruebas
```

**Importante:** estos comandos afectan al proyecto real y pueden generar cargos de Cloud Build, Cloud Functions y Artifact Registry. La sesión de inicio se realiza en Google; no enviar tokens, contraseñas, JSON de servicios ni claves a terceros.

## Pruebas después de desplegar

1. Acceder a la web con el administrador y comprobar que la membresía realmente es `principal_admin`.
2. Confirmar en Firebase Console que las 12 Functions del módulo ventas están publicadas en la región `southamerica-west1` y que Firestore usa las reglas esperadas.
3. Crear un producto y existencias de prueba en el catálogo compartido; crear una comanda de prueba. Verificar el mismo número y pedido con una segunda cuenta/dispositivo. Verificar stock y logs de auditoría.
4. Probar un abono de prueba (sin transferencia de dinero), confirmar saldo en el segundo dispositivo y que un reintento no genera un cobro duplicado.
5. Anular la comanda de prueba, revisar la liberación de stock y la devolución en la caja de pruebas. Comprobar cierre de caja sobre una fecha de pruebas.
6. Probar restricciones: usuario suspendido, solo consulta, permisos individuales, cliente y catálogo.
7. **Limpiar las pruebas** conservando auditoría y números ya asignados; nunca borrar indiscriminadamente registros o contadores para reiniciar numeración.
8. Completar respaldos automáticos, restauración verificada y revisión de experiencia móvil.

## Bloqueo deliberado de publicación del frontend

El sitio del repositorio todavía muestra Nueva Comanda y demás módulos DEMO locales por defecto; los datos reales están en `#cloud` como interfaz separada. **No fusionar a `main` ni decir a clientes que pueden operar** hasta unificar navegación y garantizar que todas las acciones apuntan exclusivamente a Firebase. La PR #3 de impresión es independiente y queda pospuesta.

Mantener el proyecto y el historial antiguos intactos. Toda migración de datos requiere revisión explícita.
