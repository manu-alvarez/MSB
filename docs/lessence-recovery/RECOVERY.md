# L’Essence — recuperación 29/12/2026

El proyecto original Next.js estuvo en `Desktop/PROYECTOS/ARANTXA`, proceso `PERFUME-EAN` en el puerto 4000, según los registros locales. La carpeta no se encuentra en su ruta, el proceso ya no figura en el inventario PM2 y no aparece una copia completa en los repositorios o archivos comprimidos recuperados. No se han alterado datos ni servicios.

Los tres archivos CSS originales se recuperaron de la caché de Chrome correspondiente al origen local de esa aplicación. Los archivos `*-original.css` conservan exactamente los bytes CSS decodificados. La versión de recuperación reutiliza las clases, distribución, espaciado, tarjetas, buscador, ficha de perfume y paleta identificados en esos estilos. Se reconstruyeron el HTML y la lógica que faltan; no se presenta como una copia exacta del proyecto Next.js. Los binarios de tipografía originales no se localizaron: se descargaron las familias abiertas Inter y Playfair Display desde Google Fonts y se alojan localmente con licencia OFL. El efecto de fondo se ha recreado como partículas sutiles; no es el motor Three.js original.

La búsqueda utiliza Open Beauty Facts por EAN/nombre con endpoints del antiguo buscador. Los datos se muestran como aparecen en la fuente y el perfil olfativo experto queda explícitamente pendiente de una fuente real. Sin APIs privadas, base de datos de terceros, IA activa, precios ni stock simulados. Escáner mediante BarcodeDetector si el navegador lo soporta; alternativa ZXing Browser 0.1.5 (paquete npm con integridad verificada, licencia MIT y bundle local) cargada solo al solicitar cámara; EAN manual siempre disponible. La cámara no se ha probado físicamente. No es una recuperación del backend anterior.

La carpeta `site` es un frontend estático y puede desplegarse bajo cualquier subruta HTTPS sin Node. Fuente: https://openfoodfacts.github.io/documentation/docs/Product-Opener/v3/products/get-api-v3-product-code/ y https://github.com/zxing-js/browser.

## Verificación
- 5 pruebas de catálogo y prueba DOM: validación EAN-13, codificación de búsqueda, rechazo de URL de imagen ajena, ficha y retorno, error/ausencia de datos sin simulación.
- Navegador Chromium: flujo de búsqueda y ficha con respuestas de prueba a 1280 × 900 y 390 × 844; se corrigió el recorte de ficha móvil. Capturas del home sin datos de prueba publicados.
- Solicitud real Open Beauty Facts por EAN de su documentación: HTTP 200, CORS *, producto beauty. Búsqueda real de Dior: HTTP 200, CORS *, 44 coincidencias declaradas por el catálogo. Una búsqueda genérica anterior agotó el timeout; se mantiene manejo de error y paginación moderada. Sin llamadas de IA.
