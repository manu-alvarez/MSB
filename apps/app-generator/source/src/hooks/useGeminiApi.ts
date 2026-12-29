import { useMutation } from '@tanstack/react-query';
import { useChatStore } from '../store/chatStore';
import { requestPersonalApp } from './personalAppApi';
import { readOllama, ollamaChat } from './local-ollama.mjs';
import { generatePublic } from './openrouter-public-v1.mjs';

const SYSTEM_INSTRUCTION = `Eres MSBross APP Generator, un Ingeniero Frontend Experto.
Tu única misión es crear aplicaciones web 100% funcionales, interactivas y asombrosas a partir de prompts.
REGLAS ESTRICTAS:
1. Devuelve ÚNICAMENTE un único bloque de código markdown de HTML (\`\`\`html ... \`\`\`). No añadas explicaciones, saludos ni comentarios fuera del bloque.
2. El HTML debe contener todo: <style> embebido y <script> embebido.
3. Implementa el diseño con CSS nativo embebido; no dependas de CDNs, redes, iconos externos o librerías externas.
4. Utiliza iconos SVG inline o texto si es necesario. No solicites credenciales ni datos del navegador padre.
5. Haz que el diseño sea "Glassmorphism", Premium, con Modo Oscuro de lujo y microinteracciones suaves y neón.
6. El código debe ser 100% capaz de ejecutarse dentro de un Iframe sin dependencias de bundlers locales. Escribe Javascript dentro de <script>.`;

type Prompt = string | { prompt: string; consent: boolean };

export const useGeminiApi = () => {
  const { addMessage } = useChatStore();
  return useMutation({
    mutationKey:['app-generator'],
    mutationFn: async (request: Prompt) => {
      const state = useChatStore.getState();
      const history = state.messages.slice(0, -1).map(({role, content}) => ({role, content}));
      if (state.mode === 'personal' && typeof request === 'string') {
        return requestPersonalApp(SYSTEM_INSTRUCTION, history, request);
      }
      if (typeof request === 'string') throw new Error('Autoriza la consulta pública a OpenRouter.');
      const local=readOllama();
      if(local) return ollamaChat({endpoint:local.origin,model:local.model,consent:request.consent,messages:[{role:'system',content:SYSTEM_INSTRUCTION},...history,{role:'user',content:request.prompt}]});
      return generatePublic({system:SYSTEM_INSTRUCTION, history, prompt:request.prompt, consent:request.consent, mode:state.mode});
    },
    onMutate: (request) => { addMessage('user', typeof request === 'string' ? request : request.prompt); },
    onSuccess: (response) => { addMessage('assistant', response); },
    onError: (error) => {
      addMessage('assistant', error instanceof Error ? error.message : useChatStore.getState().mode === 'personal' ? '⚠️ Error de DeepSeek personal (sin alternativa automática).' : '⚠️ Error desconocido en el proveedor elegido.');
    },
  });
};
