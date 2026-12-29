# Agent Forge · emisión y auditoría

La emisión local de prompt, spec, rúbrica, checklist y manifiesto sigue funcionando sin IA. La importación valida estructura y campos antes de aplicarlos. En Emisión puedes solicitar una auditoría textual opcional vía IA pública Free (status y Turnstile), o mediante tu propia clave OpenRouter Free. No se ejecutan agentes, no se conectan herramientas y el prompt original no se modifica sin revisión. La clave BYOK se conserva solo en el campo de esta página. No se envían datos sin consentimiento; cuota agotada implica error, nunca pago o fallback. Pruebas: `node --test *.test.mjs`.

La fase ADN también acepta un borrador de IA pública en JSON validado (nombre, rol, misión, usuario y restricciones). Se muestra antes de aplicar; no modifica pilares o autonomía automáticamente. Una salida inválida no altera el formulario.
