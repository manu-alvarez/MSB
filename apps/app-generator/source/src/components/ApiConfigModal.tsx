"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { readPublicKey, savePublicKey } from "../hooks/openrouter-public-v1.mjs";

export function ApiConfigModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [apiKey, setApiKey] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    if (isOpen) { setApiKey(readPublicKey()); setError(""); }
    else { setApiKey(""); }
  }, [isOpen]);
  const save = () => {
    try { savePublicKey(apiKey); setApiKey(""); onClose(); }
    catch (e) { setError(e instanceof Error ? e.message : "No se pudo guardar la clave."); }
  };
  if (!isOpen) return null;
  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
        <motion.div initial={{ opacity: 0, y: 20, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
          className="bg-[#111] border border-white/10 p-6 rounded-2xl w-full max-w-md shadow-2xl">
          <h2 className="text-xl text-white font-bold mb-2">⚙️ Configuración de IA (BYOK)</h2>
          <p className="text-xs text-white/50 mb-6">OpenRouter Free es el único proveedor público habilitado. Usa tu propia clave, guardada solo durante esta sesión de la pestaña. Sin alternativa de pago.</p>
          <a href="https://openrouter.ai/keys" target="_blank" rel="noopener noreferrer" className="text-xs underline text-fuchsia-400">Crear o gestionar clave de OpenRouter</a>
          <div className="space-y-4 mt-4">
            <label htmlFor="openrouter-key" className="block text-xs font-semibold text-white/70 mb-1">Tu API Key</label>
            <input id="openrouter-key" type="password" autoComplete="off" value={apiKey} onChange={e => setApiKey(e.target.value)}
              placeholder="sk-or-v1-…" className="w-full bg-black/50 border border-white/10 rounded-lg p-2 text-sm text-white focus:outline-none focus:border-gold" />
            <p className="text-xs text-white/50">Deja la clave vacía y guarda para eliminarla de la sesión. Las claves antiguas no se utilizarán.</p>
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
