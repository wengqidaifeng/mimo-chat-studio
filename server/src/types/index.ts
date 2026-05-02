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
  createdAt: number;
  updatedAt: number;
}

export interface ChatRequest {
  conversationId?: string;
  message: string;
  model?: string;
}

export interface StreamChunk {
  type: 'content' | 'done' | 'error';
  content?: string;
  messageId?: string;
  error?: string;
}
