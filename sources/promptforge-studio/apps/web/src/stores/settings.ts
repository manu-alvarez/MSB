import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { GenOptions } from '@pgen/core';

export const PROVIDER_IDS = [
  'none',
  'openai',
  'anthropic',
  'gemini',
  'ollama',
  'groq',
  'cerebras',
  'together',
  'together2',
  'openrouter',
  'openrouter-ox',
  'siliconflow',
  'siliconflow2',
  'deepinfra',
  'deepinfra2',
  'chub',
  'opencodezen',
  'opencodezen2',
  'opencode',
] as const;

export type ProviderChoice = (typeof PROVIDER_IDS)[number];
export type ModelProvider = Exclude<ProviderChoice, 'none'>;

interface SettingsState {
  theme: 'dark' | 'light';
  provider: ProviderChoice;
  model: string;
  baseUrl: string;
  apiKey: string;
  sendKeyToServer: boolean;
  options: GenOptions;
  setTheme: (t: SettingsState['theme']) => void;
  toggleTheme: () => void;
  setProviderConfig: (
    patch: Partial<Pick<SettingsState, 'provider' | 'model' | 'baseUrl' | 'apiKey' | 'sendKeyToServer'>>,
  ) => void;
  setOptions: (patch: Partial<GenOptions>) => void;
}

export const DEFAULT_MODELS: Partial<Record<ModelProvider, string>> = {
  openai: 'gpt-4o-mini',
  anthropic: 'claude-sonnet-4-20250514',
  gemini: 'gemini-2.0-flash',
  ollama: 'llama3.1',
};

import { defaultGenOptions } from '@pgen/core';

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      theme: 'dark',
      provider: 'none',
      model: DEFAULT_MODELS.openai ?? '',
      baseUrl: '',
      apiKey: '',
      sendKeyToServer: false,
      options: defaultGenOptions(),
      setTheme: (theme) => set({ theme }),
      toggleTheme: () => set((s) => ({ theme: s.theme === 'dark' ? 'light' : 'dark' })),
      setProviderConfig: (patch) => set(patch),
      setOptions: (patch) => set((s) => ({ options: { ...s.options, ...patch } })),
    }),
    { name: 'pf_settings', version: 1, partialize: s=>({theme:s.theme,options:s.options}), migrate: (old:unknown)=>{const s=old as Partial<SettingsState>;return {theme:s.theme,options:s.options};}, merge:(stored,current)=>({...current,...(stored as Partial<SettingsState>),provider:'none',model:'',apiKey:'',sendKeyToServer:false,baseUrl:''}) },
  ),
);

export function applyThemeDom(theme: 'dark' | 'light'): void {
  document.documentElement.dataset.theme = theme;
}
