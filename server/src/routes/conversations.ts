import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { streamChat } from '../services/mimo';
import {
  createConversation,
  getConversation,
  getAllConversations,
  addMessage,
  updateMessage,
  deleteConversation,
} from '../services/store';
import { Message, ChatRequest } from '../types';

const router = Router();

// GET /api/conversations - list all conversations
router.get('/', (_req: Request, res: Response) => {
  const conversations = getAllConversations().map(c => ({
    id: c.id,
    title: c.title,
    model: c.model,
    messageCount: c.messages.length,
    createdAt: c.createdAt,
    updatedAt: c.updatedAt,
  }));
  res.json(conversations);
});

// POST /api/conversations - create new conversation
router.post('/', (req: Request, res: Response) => {
  const { title, model } = req.body;
  const conversation = createConversation(title || 'New Chat', model);
  res.status(201).json(conversation);
});

// GET /api/conversations/:id - get single conversation
router.get('/:id', (req: Request, res: Response) => {
  const conversation = getConversation(req.params.id);
  if (!conversation) {
    res.status(404).json({ error: 'Conversation not found' });
    return;
  }
  res.json(conversation);
});

// DELETE /api/conversations/:id
router.delete('/:id', (req: Request, res: Response) => {
  const deleted = deleteConversation(req.params.id);
  if (!deleted) {
    res.status(404).json({ error: 'Conversation not found' });
    return;
  }
  res.status(204).send();
});

// POST /api/conversations/:id/chat - send message and stream response (SSE)
router.post('/:id/chat', async (req: Request, res: Response) => {
  const conversationId = req.params.id;
  const { message, model }: ChatRequest = req.body;

  if (!message?.trim()) {
    res.status(400).json({ error: 'Message is required' });
    return;
  }

  let conversation = getConversation(conversationId);
  if (!conversation) {
    conversation = createConversation('New Chat', model);
  }

  const userMessage: Message = {
    id: uuidv4(),
    role: 'user',
    content: message,
    timestamp: Date.now(),
  };
  addMessage(conversation.id, userMessage);

  const assistantMessageId = uuidv4();

  // Set SSE headers
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
    'X-Conversation-Id': conversation.id,
    'X-Message-Id': assistantMessageId,
  });

  // Build message history for API
  const apiMessages = conversation.messages.map(m => ({
    role: m.role as 'user' | 'assistant' | 'system',
    content: m.content,
  }));

  try {
    let fullContent = '';

    for await (const chunk of streamChat(apiMessages, { model: model || conversation.model })) {
      fullContent += chunk;
      res.write(`data: ${JSON.stringify({ type: 'content', content: chunk })}\n\n`);
    }

    // Save assistant message
    const assistantMessage: Message = {
      id: assistantMessageId,
      role: 'assistant',
      content: fullContent,
      timestamp: Date.now(),
    };
    addMessage(conversation.id, assistantMessage);

    res.write(`data: ${JSON.stringify({ type: 'done', messageId: assistantMessageId, conversationId: conversation.id })}\n\n`);
    res.end();
  } catch (error: any) {
    const errorMsg = error.message || 'API request failed';
    res.write(`data: ${JSON.stringify({ type: 'error', error: errorMsg })}\n\n`);
    res.end();
  }
});

export default router;
