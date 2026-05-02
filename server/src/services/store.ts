import { Conversation, Message } from '../types';
import { v4 as uuidv4 } from 'uuid';

const conversations = new Map<string, Conversation>();

export function createConversation(title: string, model: string = 'mimo-v2.5'): Conversation {
  const now = Date.now();
  const conversation: Conversation = {
    id: uuidv4(),
    title,
    messages: [],
    model,
    createdAt: now,
    updatedAt: now,
  };
  conversations.set(conversation.id, conversation);
  return conversation;
}

export function getConversation(id: string): Conversation | undefined {
  return conversations.get(id);
}

export function getAllConversations(): Conversation[] {
  return Array.from(conversations.values()).sort((a, b) => b.updatedAt - a.updatedAt);
}

export function addMessage(conversationId: string, message: Message): Conversation | undefined {
  const conversation = conversations.get(conversationId);
  if (!conversation) return undefined;

  conversation.messages.push(message);
  conversation.updatedAt = Date.now();

  if (conversation.messages.length === 1 && message.role === 'user') {
    conversation.title = message.content.slice(0, 40) + (message.content.length > 40 ? '...' : '');
  }

  return conversation;
}

export function updateMessage(conversationId: string, messageId: string, content: string): void {
  const conversation = conversations.get(conversationId);
  if (!conversation) return;

  const message = conversation.messages.find(m => m.id === messageId);
  if (message) {
    message.content = content;
    conversation.updatedAt = Date.now();
  }
}

export function deleteConversation(id: string): boolean {
  return conversations.delete(id);
}

export function getConversationMessages(conversationId: string): Message[] {
  const conversation = conversations.get(conversationId);
  return conversation ? conversation.messages : [];
}
