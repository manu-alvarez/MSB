import { useRef, useState } from 'react';
import { exportBackup, importBackup, wipeAll } from '@/db/db';
import { useSettings } from '@/stores/settings';
import { useUi } from '@/stores/ui';
import { Btn, Modal, Seg } from './common/ui';
import { Icon } from './common/Icon';
import { download } from '@/lib/files';


export function SettingsView(): JSX.Element {
  const settings = useSettings();
  const toast = useUi((s) => s.toast);
  const fileRef = useRef<HTMLInputElement>(null);
  const [wipeOpen, setWipeOpen] = useState(false);

  async function doExport(): Promise<void> {
    const json = await exportBackup();
    download(`promptforge-backup-${new Date().toISOString().slice(0, 10)}.json`, json, 'application/json');
    toast('Backup descargado', 'ok');
  }

  async function doImport(file: File): Promise<void> {
    try {
      const n = await importBackup(await file.text());
      toast(`${n} registros restaurados`, 'ok');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Import inválido', 'err');
    }
  }

  async function doWipe(): Promise<void> {
    await wipeAll();
    setWipeOpen(false);
    toast('Base de datos local purgada', 'ok');
  }

  return (
    <div className="flex flex-col gap-6 w-full max-w-4xl mx-auto pb-12">
      <div className="glass-panel p-6 shadow-xl flex flex-col gap-4">
        <h3 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
          <Icon name="sun" size={20} /> Apariencia
        </h3>
        <div className="max-w-[300px]">
          <Seg
            value={settings.theme}
            options={[
              { v: 'dark', l: 'Oscuro' },
              { v: 'light', l: 'Claro' },
            ]}
            onChange={settings.setTheme}
          />
        </div>
      </div>

      <div className="glass-panel p-6 shadow-xl"><h3 className="text-xl font-bold text-white mb-2">IA pública gratuita</h3><p className="text-sm text-foreground/70">El compilador local funciona sin conexión. En Studio, Maestro (IA gratuita) comprueba disponibilidad real y solicita consentimiento y verificación humana antes de enviar exclusivamente el texto visible. En Studio también puedes usar Ollama local, OpenRouter Free con clave de sesión opcional o DeepSeek personal si está vinculado. No se guardan claves ni se reintentan peticiones antiguas. Los resultados son recomendaciones, no garantizan la seguridad del prompt.</p></div>
      <div className="glass-panel p-6 shadow-xl flex flex-col gap-4">
        <div>
          <h3 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
            <Icon name="save" size={20} /> Gestión de Datos Locales
          </h3>
          <p className="text-sm text-foreground/60 mb-4">
            Toda tu biblioteca y prompts compilados se almacenan localmente en IndexedDB. Exporta tus datos para crear copias de seguridad.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 p-5 bg-black/20 rounded-xl border border-white/5">
          <Btn onClick={() => void doExport()}>
            <Icon name="download" size={14} /> Exportar Backup (JSON)
          </Btn>
          <Btn onClick={() => fileRef.current?.click()}>
            <Icon name="fileText" size={14} /> Importar Backup…
          </Btn>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void doImport(f);
              e.target.value = '';
            }}
          />
          <div className="ml-auto">
            <Btn variant="danger" onClick={() => setWipeOpen(true)}>
              <Icon name="trash" size={14} /> Purgar Base de Datos
            </Btn>
          </div>
        </div>
      </div>

      <Modal open={wipeOpen} title="⚠️ Purgado Crítico" onClose={() => setWipeOpen(false)}>
        <div className="p-4 bg-danger/10 border border-danger/20 rounded-xl mb-6">
          <p className="text-sm text-danger font-medium leading-relaxed">
            Se eliminarán TODOS los prompts archivados, las versiones y la cola de sincronización offline de este dispositivo. Esta operación no se puede deshacer a menos que tengas un backup.
          </p>
        </div>
        <div className="flex justify-end gap-3 mt-4">
          <Btn onClick={() => setWipeOpen(false)}>Abortar</Btn>
          <Btn variant="danger" onClick={() => void doWipe()}>
            Sí, destruir datos
          </Btn>
        </div>
      </Modal>
    </div>
  );
}
