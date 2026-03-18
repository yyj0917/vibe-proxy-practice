export interface Model {
  id: string;
  name: string;
  provider: 'anthropic' | 'openai';
}

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface ChatRequest {
  messages: ChatMessage[];
  model?: string;
}
