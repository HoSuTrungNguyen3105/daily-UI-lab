import { useCallback, useEffect, useState } from 'react';
import { STARTER_COMPONENTS } from './catalog';
import type { AutomationLog, GenerationIdea, GenerationJob, LabSettings, OutboxItem, ProviderId, UiComponent } from './types';

export const DEFAULT_PROVIDERS: Record<ProviderId, { enabled: boolean; apiKey: string; baseUrl: string; model: string }> = {
  openai: { enabled: false, apiKey: '', baseUrl: 'https://api.openai.com/v1', model: 'gpt-4o-mini' },
  groq: { enabled: false, apiKey: '', baseUrl: 'https://api.groq.com/openai/v1', model: 'llama-3.3-70b-versatile' },
  ollama: { enabled: false, apiKey: '', baseUrl: 'http://localhost:11434', model: 'llama3.1' },
  sakana: { enabled: false, apiKey: '', baseUrl: 'https://api.sakana.ai/v1', model: 'sakana-namazu' },
};

function mergeSettings(raw: Partial<LabSettings> | undefined): LabSettings {
  const merged: LabSettings = { ...DEFAULT_SETTINGS, ...(raw ?? {}) };
  const providers = { ...DEFAULT_PROVIDERS };
  if (raw?.aiProviders) {
    (Object.keys(providers) as ProviderId[]).forEach((id) => {
      providers[id] = { ...DEFAULT_PROVIDERS[id], ...(raw.aiProviders?.[id] ?? {}) };
    });
  }
  if (!providers.sakana.model) providers.sakana.model = DEFAULT_PROVIDERS.sakana.model; // model mặc định theo payload mẫu Sakana
  merged.aiProviders = providers;
  return merged;
}

// Local persistence layer — the app is client-only (no backend): all state
// lives in this browser's localStorage; sharing/publishing goes through n8n.
const KEY = 'dailyui.lab.v1';

export interface LabState {
  generated: UiComponent[];       // components created via Generator / automation in this browser
  favorites: string[];            // component ids
  jobs: GenerationJob[];
  ideas: GenerationIdea[];
  automationLogs: AutomationLog[];
  outbox: OutboxItem[];           // hàng đợi gửi ra ngoài (Google Doc / GitHub) qua n8n
  settings: LabSettings;
}

export const DEFAULT_N8N_URL = 'https://desktop-pnqioet.tail3bc25f.ts.net';

const DEFAULT_SETTINGS: LabSettings = {
  dailyEnabled: false,
  schedule: '07:00',
  autoPublish: false,
  model: 'local-generator',
  n8nBaseUrl: (import.meta.env.VITE_N8N_URL as string | undefined) ?? DEFAULT_N8N_URL,
  googleDocId: '',
  githubRepo: 'HoSuTrungNguyen3105/daily-UI-lab',
  githubBranch: 'main',
  autoPushOnApprove: true,
  aiProviders: DEFAULT_PROVIDERS,
  activeProvider: 'local',
};

const EMPTY: LabState = { generated: [], favorites: [], jobs: [], ideas: [], automationLogs: [], outbox: [], settings: DEFAULT_SETTINGS };

function load(): LabState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return EMPTY;
    const parsed = JSON.parse(raw) as Partial<LabState>;
    return { ...EMPTY, ...parsed, settings: mergeSettings(parsed.settings) };
  } catch { return EMPTY; }
}

let state: LabState = load();
const listeners = new Set<() => void>();
function emit() { localStorage.setItem(KEY, JSON.stringify(state)); listeners.forEach((l) => l()); }

export function useLabState(): LabState {
  const [, force] = useState(0);
  useEffect(() => { const l = () => force((n) => n + 1); listeners.add(l); return () => { listeners.delete(l); }; }, []);
  return state;
}

export const allComponents = (s: LabState): UiComponent[] => [...s.generated, ...STARTER_COMPONENTS];
export const findComponent = (s: LabState, idOrSlug: string): UiComponent | undefined =>
  allComponents(s).find((c) => c.id === idOrSlug || c.slug === idOrSlug);

export function toggleFavorite(id: string) {
  state = { ...state, favorites: state.favorites.includes(id) ? state.favorites.filter((f) => f !== id) : [...state.favorites, id] };
  emit();
}
export function addGenerated(c: UiComponent) { state = { ...state, generated: [c, ...state.generated] }; emit(); }
export function updateComponent(id: string, patch: Partial<UiComponent>) {
  state = { ...state, generated: state.generated.map((c) => (c.id === id ? { ...c, ...patch } : c)) };
  emit();
}
export function removeGenerated(id: string) {
  state = { ...state, generated: state.generated.filter((c) => c.id !== id), favorites: state.favorites.filter((f) => f !== id) };
  emit();
}
export function addJob(j: GenerationJob) { state = { ...state, jobs: [j, ...state.jobs] }; emit(); }
export function updateJob(id: string, patch: Partial<GenerationJob>) {
  state = { ...state, jobs: state.jobs.map((j) => (j.id === id ? { ...j, ...patch } : j)) };
  emit();
}
export function addIdea(i: GenerationIdea) { state = { ...state, ideas: [i, ...state.ideas] }; emit(); }
export function addAutomationLog(l: AutomationLog) { state = { ...state, automationLogs: [l, ...state.automationLogs].slice(0, 100) }; emit(); }
export function addOutbox(o: OutboxItem) { state = { ...state, outbox: [o, ...state.outbox].slice(0, 100) }; emit(); }
export function updateOutbox(id: string, patch: Partial<OutboxItem>) {
  state = { ...state, outbox: state.outbox.map((o) => (o.id === id ? { ...o, ...patch, updatedAt: new Date().toISOString() } : o)) };
  emit();
}
export function updateSettings(patch: Partial<LabSettings>) { state = { ...state, settings: { ...state.settings, ...patch } }; emit(); }
export function updateProvider(id: ProviderId, patch: Partial<LabSettings['aiProviders'][ProviderId]>) {
  const next = { ...state.settings.aiProviders[id], ...patch };
  if ('apiKey' in patch) next.keyUpdatedAt = patch.apiKey ? new Date().toISOString() : undefined;
  state = { ...state, settings: { ...state.settings, aiProviders: { ...state.settings.aiProviders, [id]: next } } };
  emit();
}

export const useToggleFavorite = () => useCallback((id: string) => toggleFavorite(id), []);
export const uid = (p: string) => `${p}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
