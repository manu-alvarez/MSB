# AI Agent Builder PRO · prueba textual

El laboratorio valida localmente los campos esenciales, duplicados y configuración, y permite una prueba textual con la conexión existente OpenRouter Free/Ollama o con IA pública Free (status, consentimiento y Turnstile). No ejecuta herramientas ni carga RAG remoto. Las respuestas y validaciones se muestran completas. La importación se valida, no importa credenciales y los campos renderizados se tratan como texto. Pruebas: `node --test *.test.mjs`.

El borrador de IA pública valida exactamente nombre, descripción, prompt e instrucciones. El usuario decide aplicarlo; herramientas, memoria, RAG, personalidad y conexión permanecen intactas. La prueba textual sigue separada.
