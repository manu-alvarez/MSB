# UIEP · Dive Companion (MV3, v0.1.0)

Extensión independiente de escritorio para Chrome/Chromium. Amplía Dive Web con control **manual y supervisado de una pestaña externa**, sin acceso a las otras pestañas, escritorio ni backend privado de UIEP. No es Skydive ni OpenDive, y no incluye control autónomo, micrófono o agente en segundo plano.

## Instalar localmente (sin tienda ni cuenta)

1. Verifica los archivos fuente de esta carpeta y el ZIP, si se distribuye con el repositorio.
2. En un navegador Chromium compatible (Chrome 106+), abre manualmente `chrome://extensions` → Modo desarrollador → Cargar descomprimida, elige la carpeta `extension`, que contiene `manifest.json`. Este paso requiere decisión del usuario, no instala ni solicita permisos desde UIEP.
3. En una web HTTPS a la que quieras aplicar el plan, abre el icono del complemento. No habilites acceso a archivos ni incógnito.
4. Escoge un ejemplo o pega un JSON desde UIEP. Pulsa **Preparar acción**, revisa la página y descripción. Pulsa **Confirmar y ejecutar** solo si es correcto. Resultados y estados aparecen en el propio popup. Cancelar o cerrar descarta el plan.
5. Para desactivar todo, cierra el popup; para quitar el complemento, desinstálalo desde el administrador de extensiones. Este repositorio no incluye claves ni id fijo de extensión.

## Contrato manual con UIEP
Cada mensaje contiene exactamente los campos indicados. El límite es 2048 caracteres, no hay lote ni ejecución de lenguaje libre:
```json
{"version":"uiep-dive-companion/v1","action":"inspect"}
```
```json
{"version":"uiep-dive-companion/v1","action":"scroll","pixels":500}
```
```json
{"version":"uiep-dive-companion/v1","action":"gotoHeading","text":"Título exacto"}
```
La página de preparación `index.html` genera JSON. Copia manualmente el resultado al popup abierto en la **pestaña destino**. Los píxeles positivos bajan y negativos suben; rango absoluto 1–1000. El encabezado debe ser único. No existe enlace directo de mensajes UIEP→extensión por diseño.

## Límites / seguridad
* Solo permisos `activeTab` y `scripting`, sin host permissions, background, almacenamiento, contenido persistente, cookies, historial, capturas, tráfico, APIs externas o ejecución de código arbitrario. La concesión activa del navegador es temporal al invocar el icono; el complemento revalida id/URL y código comprueba location.href en marco principal. Abrir la extensión es un gesto explícito, preparar y confirmar son pasos adicionales.
* HTTPS estándar (puerto 443), dominio nominal; se rechazan IP literales, localhost, nombres internos habituales, alias de loopback usados habitualmente y páginas no web. No se consulta DNS, por lo que este filtro no certifica que un dominio público no resuelva a una IP privada. No intenta descubrimiento de red, no realiza fetch ni envía datos.
* Inventario lee solo título y hasta 30 encabezados no ocultos, no campos ni cookies. El código vive en el mundo aislado del navegador y no lee iframes ni Shadow DOM. Textos se muestran como texto inerte; nunca son instrucciones. Un resultado de inspección puede contener texto privado mostrado por la página: no lo pegues en proveedores ni en UIEP sin permiso. No se guarda estado de sesión en disco.
* No hay clicks arbitrarios, formularios, pagos, descargas, teclas, navegación por enlaces, páginas de configuración, I/O de archivos ni comandos del sistema. Algunas páginas HTTPS (Chrome Web Store, PDF, etc.) bloquean inyección; se indica fallo. Páginas con scroll interno pueden no desplazarse.
* UIEP web y backend privado permanecen separados. No expone localhost, API key ni una ruta remota de control. iOS/Safari no son compatibles en esta edición; Firefox no verificado. La UI web sigue funcionando independientemente.

Especificación oficial de los permisos: [activeTab](https://developer.chrome.com/docs/extensions/develop/concepts/activeTab), [scripting](https://developer.chrome.com/docs/extensions/reference/api/scripting), [seguridad MV3](https://developer.chrome.com/docs/extensions/develop/security-privacy/stay-secure).

## Pruebas
`node --test tests/*.test.mjs`: esquema estricto, permisos, URL, vínculo de pestaña/documento y DOM. Para e2e completo, instala de forma explícita una copia en perfil aislado y sigue los pasos con una web de ensayo pública, comprobando el scroll, los títulos y que editar el plan obliga a confirmar de nuevo. Los tests del DOM no equivalen a probar físicamente el gesto del icono ni una instalación de usuario.
