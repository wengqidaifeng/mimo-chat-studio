import { useState, useCallback, useEffect, useRef } from 'react';
import { Conversation, Message, Theme } from './types';
import * as api from './services/api';
import Sidebar from './components/Sidebar';
import ChatArea from './components/ChatArea';
import Header from './components/Header';

export default function App() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversation, setActiveConversation] = useState<Conversation | null>(null);
  const [streamingContent, setStreamingContent] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [theme, setTheme] = useState<Theme>(() => {
    return (localStorage.getItem('theme') as Theme) || 
           (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  });
  const [selectedModel, setSelectedModel] = useState('mimo-v2.5');
  const abortControllerRef = useRef<AbortController | null>(null);

  // Apply theme
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Load conversations
  useEffect(() => {
    loadConversations();
  }, []);

  const loadConversations = async () => {
    try {
      const data = await api.fetchConversations();
      setConversations(data);
    } catch {
      // Server might not be running yet
    }
  };

  const toggleTheme = useCallback(() => {
    setTheme(t => t === 'dark' ? 'light' : 'dark');
  }, []);

  const handleNewChat = useCallback(async () => {
    try {
      const conv = await api.createConversation('New Chat', selectedModel);
      setConversations(prev => [conv, ...prev]);
      setActiveConversation(conv);
      setStreamingContent('');
    } catch {
      // offline mode
      const offlineConv: Conversation = {
        id: Date.now().toString(),
        title: 'New Chat',
        messages: [],
        model: selectedModel,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      setConversations(prev => [offlineConv, ...prev]);
      setActiveConversation(offlineConv);
    }
  }, [selectedModel]);

  const handleSelectConversation = useCallback(async (id: string) => {
    try {
      const conv = await api.getConversation(id);
      setActiveConversation(conv);
      setStreamingContent('');
    } catch {
      const localConv = conversations.find(c => c.id === id);
      if (localConv) setActiveConversation(localConv);
    }
  }, [conversations]);

  const handleDeleteConversation = useCallback(async (id: string) => {
    try {
      await api.deleteConversation(id);
    } catch {
      // ignore
    }
    setConversations(prev => prev.filter(c => c.id !== id));
    if (activeConversation?.id === id) {
      setActiveConversation(null);
      setStreamingContent('');
    }
  }, [activeConversation]);

  const handleSendMessage = useCallback(async (content: string) => {
    if (!content.trim() || isStreaming) return;

    let conv = activeConversation;
    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content,
      timestamp: Date.now(),
    };

    // Create conversation if none active
    if (!conv) {
      const newConv: Conversation = {
        id: Date.now().toString(),
        title: content.slice(0, 40) + (content.length > 40 ? '...' : ''),
        messages: [userMsg],
        model: selectedModel,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      conv = newConv;
      setConversations(prev => [newConv, ...prev]);
      setActiveConversation(newConv);
    } else {
      conv = { ...conv, messages: [...conv.messages, userMsg] };
      setActiveConversation(conv);
    }

    setIsStreaming(true);
    setStreamingContent('');

    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    const assistantId = 'assistant-' + Date.now().toString();
    let accumulatedContent = '';

    try {
      await api.sendMessage(
        conv.id,
        content,
        selectedModel,
        (chunk) => {
          accumulatedContent += chunk;
          setStreamingContent(accumulatedContent);
        },
        (messageId, conversationId, fullContent) => {
          const assistantMsg: Message = {
            id: messageId || assistantId,
            role: 'assistant',
            content: fullContent,
            timestamp: Date.now(),
          };

          setActiveConversation(prev => {
            if (!prev) return null;
            const updated = {
              ...prev,
              id: conversationId || prev.id,
              messages: [...prev.messages, assistantMsg],
              updatedAt: Date.now(),
            };
            setConversations(prevConvs => {
              const exists = prevConvs.find(c => c.id === updated.id);
              if (exists) {
                return prevConvs.map(c => c.id === updated.id ? updated : c);
              }
              return [updated, ...prevConvs];
            });
            return updated;
          });
          setStreamingContent('');
          setIsStreaming(false);
        },
        (error) => {
          const errorMsg: Message = {
            id: assistantId,
            role: 'assistant',
            content: `Error: ${error}`,
            timestamp: Date.now(),
          };
          setActiveConversation(prev => prev ? { ...prev, messages: [...prev.messages, errorMsg] } : null);
          setStreamingContent('');
          setIsStreaming(false);
        },
        abortController.signal
      );
    } catch (error: any) {
      if (error.name !== 'AbortError') {
        const errorMsg: Message = {
          id: assistantId,
          role: 'assistant',
          content: `Error: ${error.message || 'Request failed'}`,
          timestamp: Date.now(),
        };
        setActiveConversation(prev => prev ? { ...prev, messages: [...prev.messages, errorMsg] } : null);
      }
      setStreamingContent('');
      setIsStreaming(false);
    }
  }, [activeConversation, isStreaming, selectedModel]);

  const handleStopGeneration = useCallback(() => {
    abortControllerRef.current?.abort();
    setIsStreaming(false);
    if (streamingContent) {
      const assistantMsg: Message = {
        id: 'assistant-' + Date.now().toString(),
        role: 'assistant',
        content: streamingContent + '\n\n[Generation stopped]',
        timestamp: Date.now(),
      };
      setActiveConversation(prev => prev ? { ...prev, messages: [...prev.messages, assistantMsg] } : null);
      setStreamingContent('');
    }
  }, [streamingContent]);

  return (
    <div className="flex h-screen bg-white dark:bg-gray-950">
      <Sidebar
        conversations={conversations}
        activeId={activeConversation?.id || null}
        onSelect={handleSelectConversation}
        onDelete={handleDeleteConversation}
        onNewChat={handleNewChat}
      />
      <div className="flex-1 flex flex-col min-w-0">
        <Header
          title={activeConversation?.title || 'MiMo Chat Studio'}
          theme={theme}
          onToggleTheme={toggleTheme}
          selectedModel={selectedModel}
          onModelChange={setSelectedModel}
        />
        <ChatArea
          messages={activeConversation?.messages || []}
          streamingContent={streamingContent}
          isStreaming={isStreaming}
          onSendMessage={handleSendMessage}
          onStopGeneration={handleStopGeneration}
          onNewChat={handleNewChat}
        />
      </div>
    </div>
  );
}
