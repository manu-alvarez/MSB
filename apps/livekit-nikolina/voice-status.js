(() => {
 const status = document.getElementById('voice-status');
 if (!status) return;
 const message = () => {
  status.textContent = navigator.onLine === false ? 'Sin internet. La carta de muestra sigue disponible.' : 'Si aparece el botón de voz, puedes iniciar una conversación. La conexión y el micrófono dependen de LiveKit.';
 };
 window.addEventListener('error', event => {
  if (event.target?.id === 'voice-widget') status.textContent = 'No se ha podido cargar el asistente de voz. Vuelve a intentarlo más tarde o consulta la carta.';
 },true);
 window.addEventListener('online',message);window.addEventListener('offline',message);
 message();
})();
