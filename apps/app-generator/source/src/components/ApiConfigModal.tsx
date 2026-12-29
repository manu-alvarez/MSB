"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { readOllama, saveOllama } from "../hooks/local-ollama.mjs";
import { readPublicKey, savePublicKey } from "../hooks/openrouter-public-v1.mjs";

export function ApiConfigModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [apiKey, setApiKey] = useState("");
  const [error, setError] = useState("");
  const [provider, setProvider] = useState<"openrouter"|"ollama">("openrouter");
  const [endpoint, setEndpoint] = useState("http://localhost:11434");
  const [model, setModel] = useState("");
  useEffect(() => {
    if (isOpen) { const local=readOllama(); setProvider(local?"ollama":"openrouter"); setEndpoint(local?.origin||"http://localhost:11434"); setModel(local?.model||""); setApiKey(readPublicKey()); setError(""); }
    else { setApiKey(""); }
  }, [isOpen]);
  const save = () => {
    try { if(provider==="ollama"){saveOllama(endpoint,model); } else {savePublicKey(apiKey); saveOllama("","");} setApiKey(""); window.dispatchEvent(new Event("appgen-provider-changed")); onClose(); }
    catch (e) { setError(e instanceof Error ? e.message : "No se pudo guardar la clave."); }
  };
  if (!isOpen) return null;
  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
        <motion.div initial={{ opacity: 0, y: 20, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
          className="bg-[#111] border border-white/10 p-6 rounded-2xl w-full max-w-md shadow-2xl">
          <h2 className="text-xl text-white font-bold mb-2">⚙️ Configuración de IA (BYOK)</h2>
          <p className="text-xs text-white/50 mb-6">OpenRouter Free con clave propia u Ollama en tu servidor elegido. Configuración de sesión. Sin alternativa automática ni credenciales del propietario.</p>
          <label className="block text-xs text-white/70">Proveedor<select value={provider} onChange={e=>setProvider(e.target.value==="ollama"?"ollama":"openrouter")} className="block w-full bg-black p-2 text-white rounded-lg"><option value="openrouter">OpenRouter Free (BYOK)</option><option value="ollama">Ollama (local / Tailscale HTTPS)</option></select></label>
          {provider==="openrouter" && <a href="https://openrouter.ai/keys" target="_blank" rel="noopener noreferrer" className="text-xs underline text-fuchsia-400">Crear o gestionar clave de OpenRouter</a>}
          <div className="space-y-4 mt-4">
            {provider==="ollama" ? <><label className="block text-xs text-white/70">URL base de Ollama<input value={endpoint} onChange={e=>setEndpoint(e.target.value)} className="block w-full bg-black p-2 text-white rounded-lg" /></label><label className="block text-xs text-white/70">Modelo instalado<input value={model} onChange={e=>setModel(e.target.value)} placeholder="qwen3.5:4b" className="block w-full bg-black p-2 text-white rounded-lg" /></label><p className="text-xs text-white/50">Requiere que tu servidor permita CORS desde este origen y sea accesible. No se conectará sin tu autorización.</p></> : <><label htmlFor="openrouter-key" className="block text-xs font-semibold text-white/70 mb-1">Tu API Key</label>
            <input id="openrouter-key" type="password" autoComplete="off" value={apiKey} onChange={e => setApiKey(e.target.value)}
              placeholder="sk-or-v1-…" className="w-full bg-black/50 border border-white/10 rounded-lg p-2 text-sm text-white focus:outline-none focus:border-gold" />
            <p className="text-xs text-white/50">Deja la clave vacía y guarda para eliminarla de la sesión. Las claves antiguas no se utilizarán.</p></>}
            {error && <p role="alert" className="text-xs text-red-400">{error}</p>}
          </div>
          <div className="flex items-center justify-end gap-3 mt-8">
            <button onClick={onClose} className="px-4 py-2 text-xs font-semibold text-white/60 hover:text-white transition-colors">Cancelar</button>
            <button onClick={save} className="px-6 py-2 text-xs font-bold text-black bg-gold rounded-lg shadow-[0_0_15px_rgba(255,215,0,0.3)] hover:scale-105 transition-transform">Guardar</button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
export default ApiConfigModal;
