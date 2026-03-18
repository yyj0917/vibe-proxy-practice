import type { Model } from '@/types/chat';

export const MODELS: Model[] = [
  // GPT-5 계열 (Codex, Plus 구독)
  { id: 'gpt-5.4', name: 'GPT-5.4', provider: 'openai' },
  { id: 'gpt-5.4-mini', name: 'GPT-5.4 Mini', provider: 'openai' },
  { id: 'gpt-5.3-codex-spark', name: 'GPT-5.3 Codex Spark', provider: 'openai' },
  { id: 'gpt-5.3-codex', name: 'GPT-5.3 Codex', provider: 'openai' },
  { id: 'gpt-5.2', name: 'GPT-5.2', provider: 'openai' },
  { id: 'gpt-5.2-codex', name: 'GPT-5.2 Codex', provider: 'openai' },
  { id: 'gpt-5.1', name: 'GPT-5.1', provider: 'openai' },
  { id: 'gpt-5.1-codex-max', name: 'GPT-5.1 Codex Max', provider: 'openai' },
  { id: 'gpt-5.1-codex', name: 'GPT-5.1 Codex', provider: 'openai' },
  { id: 'gpt-5.1-codex-mini', name: 'GPT-5.1 Codex Mini', provider: 'openai' },
  { id: 'gpt-5', name: 'GPT-5', provider: 'openai' },
  { id: 'gpt-5-codex', name: 'GPT-5 Codex', provider: 'openai' },
  { id: 'gpt-5-codex-mini', name: 'GPT-5 Codex Mini', provider: 'openai' },
];

export const DEFAULT_MODEL =
  process.env.DEFAULT_MODEL ?? 'gpt-5.4';

export const PROXY_BASE_URL =
  process.env.PROXY_BASE_URL ?? 'http://localhost:8317/v1';

export const PROXY_API_KEY =
  process.env.PROXY_API_KEY ?? 'sk-placeholder';
