import { Sparkles, MessageSquare, Code2, Lightbulb, Globe } from 'lucide-react';

interface EmptyStateProps {
  onNewChat: () => void;
  onSendMessage: (content: string) => void;
  isStreaming: boolean;
}

const SUGGESTIONS = [
  {
    icon: Code2,
    title: 'Write code',
    prompt: 'Write a Python function that implements quicksort with detailed comments',
  },
  {
    icon: Lightbulb,
    title: 'Brainstorm ideas',
    prompt: 'Generate 5 innovative AI application ideas for the education sector',
  },
  {
    icon: Globe,
    title: 'Explain concepts',
    prompt: 'Explain how transformer models work in simple terms with examples',
  },
  {
    icon: MessageSquare,
    title: 'Creative writing',
    prompt: 'Write a short sci-fi story about AI discovering emotions in 300 words',
  },
];

export default function EmptyState({ onNewChat, onSendMessage, isStreaming }: EmptyStateProps) {
  return (
    <div className="flex-1 flex items-center justify-center px-4">
      <div className="max-w-lg w-full text-center">
        {/* Logo */}
        <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-primary-500 to-purple-600 
                        flex items-center justify-center shadow-lg shadow-primary-500/25">
          <Sparkles size={32} className="text-white" />
        </div>

        <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-2">
          MiMo Chat Studio
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-8">
          Powered by Xiaomi MiMo — Your AI assistant for coding, writing, and beyond
        </p>

        {/* Suggestions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {SUGGESTIONS.map((s, i) => {
            const Icon = s.icon;
            return (
              <button
                key={i}
                onClick={() => !isStreaming && onSendMessage(s.prompt)}
                disabled={isStreaming}
                className="flex items-start gap-3 p-3.5 rounded-xl border border-gray-200 dark:border-gray-700
                           hover:border-primary-300 dark:hover:border-primary-700
                           hover:bg-primary-50/50 dark:hover:bg-primary-950/20
                           transition-all duration-200 text-left group disabled:opacity-50"
              >
                <div className="w-8 h-8 rounded-lg bg-primary-50 dark:bg-primary-950/30 
                                flex items-center justify-center shrink-0 mt-0.5
                                group-hover:bg-primary-100 dark:group-hover:bg-primary-950/50 transition-colors">
                  <Icon size={16} className="text-primary-600 dark:text-primary-400" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-0.5">
                    {s.title}
                  </p>
                  <p className="text-xs text-gray-400 dark:text-gray-500 line-clamp-2">
                    {s.prompt}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        <p className="text-xs text-gray-400 dark:text-gray-500 mt-8">
          MiMo V2.5 model selected • Responses are AI-generated and may be inaccurate
        </p>
      </div>
    </div>
  );
}
