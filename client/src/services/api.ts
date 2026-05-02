const API_BASE = '/api';

export async function fetchConversations() {
  const res = await fetch(`${API_BASE}/conversations`);
  if (!res.ok) throw new Error('Failed to fetch conversations');
  return res.json();
}

export async function createConversation(title: string = 'New Chat', model: string = 'mimo-v2.5') {
  const res = await fetch(`${API_BASE}/conversations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, model }),
  });
  if (!res.ok) throw new Error('Failed to create conversation');
  return res.json();
}

export async function getConversation(id: string) {
  const res = await fetch(`${API_BASE}/conversations/${id}`);
  if (!res.ok) throw new Error('Failed to fetch conversation');
  return res.json();
}

export async function deleteConversation(id: string) {
  const res = await fetch(`${API_BASE}/conversations/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to delete conversation');
}

export async function sendMessage(
  conversationId: string,
  message: string,
  model: string,
  onChunk: (chunk: string) => void,
  onDone: (messageId: string, conversationId: string, fullContent: string) => void,
  onError: (error: string) => void,
  signal?: AbortSignal
): Promise<void> {
  const res = await fetch(`${API_BASE}/conversations/${conversationId}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, model }),
    signal,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(err.error || 'Request failed');
  }

  const newConversationId = res.headers.get('X-Conversation-Id') || conversationId;
  const assistantMessageId = res.headers.get('X-Message-Id') || '';

  const reader = res.body?.getReader();
  if (!reader) throw new Error('No response body');

  const decoder = new TextDecoder();
  let buffer = '';
  let fullContent = '';

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (!line.startsWith('data: ')) continue;
        try {
          const data = JSON.parse(line.slice(6));
          if (data.type === 'content' && data.content) {
            fullContent += data.content;
            onChunk(data.content);
          } else if (data.type === 'done') {
            onDone(data.messageId || assistantMessageId, data.conversationId || newConversationId, fullContent);
            return;
          } else if (data.type === 'error') {
            onError(data.error || 'Unknown error');
            return;
          }
        } catch {
          // skip parse errors
        }
      }
    }
    // If stream ends without 'done', treat as completion
    onDone(assistantMessageId, newConversationId, fullContent);
  } finally {
    reader.releaseLock();
  }
}
