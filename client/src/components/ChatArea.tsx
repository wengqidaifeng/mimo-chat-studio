import { useRef, useEffect } from 'react';
import { Message } from '../types';
import MessageBubble from './MessageBubble';
import ChatInput from './ChatInput';
import EmptyState from './EmptyState';
import { Bot } from 'lucide-react';

interface ChatAreaProps {
  messages: Message[];
  streamingContent: string;
  isStreaming: boolean;
  onSendMessage: (content: string) => void;
  onStopGeneration: () => void;
  onNewChat: () => void;
}

export default function ChatArea({
  messages,
  streamingContent,
  isStreaming,
  onSendMessage,
  onStopGeneration,
  onNewChat,
}: ChatAreaProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const hasMessages = messages.length > 0 || isStreaming;

  // Auto-scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamingContent]);

  if (!hasMessages) {
    return (
      <div className="flex-1 flex flex-col">
        <EmptyState onNewChat={onNewChat} onSendMessage={onSendMessage} isStreaming={isStreaming} />
        <ChatInput
          onSendMessage={onSendMessage}
          onStopGeneration={onStopGeneration}
          isStreaming={isStreaming}
        />
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col min-h-0">
      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto">
        {messages.map(msg => (
          <MessageBubble key={msg.id} message={msg} />
        ))}

        {/* Streaming placeholder */}
        {isStreaming && streamingContent && (
          <div className="flex gap-4 px-5 py-4 bg-gray-50 dark:bg-gray-900/50">
            <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0
                            bg-gradient-to-br from-purple-500 to-pink-500 text-white">
              <Bot size={16} />
            </div>
            <div className="flex-1 min-w-0 pt-0.5">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">MiMo</span>
                <span className="inline-flex gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-pulse-dot" 
                        style={{ animationDelay: '0s' }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-pulse-dot" 
                        style={{ animationDelay: '0.2s' }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-pulse-dot" 
                        style={{ animationDelay: '0.4s' }} />
                </span>
              </div>
              <div className="prose prose-sm dark:prose-invert max-w-none">
                <p className="text-sm text-gray-800 dark:text-gray-200 whitespace-pre-wrap leading-relaxed">
                  {streamingContent}
                  <span className="inline-block w-0.5 h-4 bg-primary-500 ml-0.5 align-middle animate-pulse" />
                </p>
              </div>
            </div>
          </div>
        )}

        {isStreaming && !streamingContent && (
          <div className="flex gap-4 px-5 py-4 bg-gray-50 dark:bg-gray-900/50">
            <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0
                            bg-gradient-to-br from-purple-500 to-pink-500 text-white">
              <Bot size={16} />
            </div>
            <div className="flex-1 pt-0.5">
              <span className="inline-flex gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-pulse-dot" 
                      style={{ animationDelay: '0s' }} />
                <span className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-pulse-dot" 
                      style={{ animationDelay: '0.2s' }} />
                <span className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-pulse-dot" 
                      style={{ animationDelay: '0.4s' }} />
              </span>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <ChatInput
        onSendMessage={onSendMessage}
        onStopGeneration={onStopGeneration}
        isStreaming={isStreaming}
      />
    </div>
  );
}
