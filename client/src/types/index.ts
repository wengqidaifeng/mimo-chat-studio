export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  model: string;
  messageCount?: number;
  createdAt: number;
  updatedAt: number;
}

export interface StreamChunk {
  type: 'content' | 'done' | 'error';
  content?: string;
  messageId?: string;
  conversationId?: string;
  error?: string;
}

export interface AppSettings {
  apiKey: string;
  apiBase: string;
  model: string;
  temperature: number;
  maxTokens: number;
}

export type Theme = 'light' | 'dark';
