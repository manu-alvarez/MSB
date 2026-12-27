import { create } from 'zustand';

export type Role = 'user' | 'assistant';
export type ProviderMode = 'public' | 'personal';

export interface Message {
  id: string;
  role: Role;
  content: string;
  timestamp: number;
}

interface ChatState {
  messages: Message[];
  mode: ProviderMode;
  publicMessages: Message[];
  personalMessages: Message[];
  setMode: (mode: ProviderMode) => void;
  addMessage: (role: Role, content: string) => void;
  clearMessages: () => void;
}

export const useChatStore = create<ChatState>((set) => ({
  messages: [],
  mode: 'public',
  publicMessages: [],
  personalMessages: [],
  setMode: (mode) => set((state) => {
    if (mode === state.mode) return state;
    return {
      mode, messages: mode === 'personal' ? state.personalMessages : state.publicMessages,
      publicMessages: state.mode === 'public' ? state.messages : state.publicMessages,
      personalMessages: state.mode === 'personal' ? state.messages : state.personalMessages,
    };
  }),
  addMessage: (role, content) =>
    set((state) => ({
      messages: [
        ...state.messages,
        { id: crypto.randomUUID(), role, content, timestamp: Date.now() },
      ],
    })),
  clearMessages: () => set({ messages: [] }),
}));
