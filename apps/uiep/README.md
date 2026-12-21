# UIEP · Universal Intelligence Engineering Platform

**Laboratorio público estático**, basado en el candidato UIEP P9 (`2c701be`). No es la consola privada, un servicio LLM ni un despliegue del runtime. El catálogo describe 20 tipos de contrato, 17 con generador en el código UIEP; las capacidades de ejecución privadas requieren recursos, autorización y configuración. No se muestran métricas de inferencia.

## Qué sí funciona aquí

- Presets y generación declarativa de **SkillPack** y **PromptSystem**, con sus esquemas reales y exportadores originales de UIEP; cualquier edición obliga a validar de nuevo.
- Registro efímero de identidades y versiones en memoria, rechazo de colisiones de contenido y selección explícita; desaparece al recargar la página.
- ZIP portable: SKILL.md, contrato E/S o manifiesto de prompts y su CLI Node offline. Los ZIP llevan huellas SHA-256 por archivo y su propia huella, no son respuestas de un modelo.
- Composición declarativa de versiones registradas, dependencias explícitas, comprobación de ciclos mediante el algoritmo UIEP y ZIP con orden topológico. El formato local `uiep-public-composition-v1` no se presenta como un deployment o proyecto UES ejecutado.
- Catálogo filtrable de tipos con distinción entre el laboratorio y la implementación privada. No hay Dives/captura, scripts host, autenticación, modelos, integraciones o herramientas conectadas en esta página pública.

## Privacidad

No se usa almacenamiento persistente, servicios externos, ni llamadas de red en el laboratorio (CSP `connect-src 'none'`). Solo se descargan archivos explícitamente solicitados. No pegues claves ni datos personales. Los Skills no se ejecutan en el navegador; su instalación en un cliente externo requiere la decisión y permisos de su usuario. Los prompts se exportan con render y fixtures literales offline, sin modelos.

## Procedencia técnica

`engine.mjs` incluye un subconjunto puro de UIEP P9: contratos de `@uiep/agent-spec` (Zod 3.25.76), `buildSkillPackDoc`, `buildPromptSystemDoc`, catálogo `ARTIFACT_CATALOG`, exportadores Agent Skills y PromptRenderer, `buildPreset`, `DraftRevision` y `topoSortDraft`. `engine-source.ts` conserva el adaptador y fragmentos generadores extraídos. `demo.mjs` contiene el registro y ensamblador ZIP STORED para navegador; no se incluyen servicios backend, URLs privadas o credenciales. Licencia de Zod en `ZOD-LICENSE.txt`.

La aplicación se sirve en `/MSB/apps/uiep/` o cualquier subdirectorio HTTPS con los assets relativos. No necesita npm ni servidores en ejecución para uso público. El paquete no incorpora un compilador de UIEP, solo el motor derivado y el código frontend legible.

### Reproducir la compilación y QA

Desde el repositorio MSB, con el checkout P9 de UIEP ya disponible y sus dependencias instaladas (el script no las descarga):

```sh
python3 apps/uiep/tools/build-engine.py /ruta/al/checkout/UIEP/apps/uiep
python3 apps/uiep/tools/smoke.py --output /tmp/uiep-public-evidence --node /ruta/a/node
```

La prueba requiere Python/Playwright y Chromium previamente disponibles. Levanta un servidor temporal solo en `127.0.0.1`, abre `/MSB/apps/uiep/`, prueba validación, colisión de versiones, descargas y composición, y ejecuta únicamente un fixture de texto sintético del paquete de prompts. No instala nada ni usa proveedores.
