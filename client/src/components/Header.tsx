import { Theme } from '../types';
import { Sun, Moon, Sparkles } from 'lucide-react';

interface HeaderProps {
  title: string;
  theme: Theme;
  onToggleTheme: () => void;
  selectedModel: string;
  onModelChange: (model: string) => void;
}

const MODELS = [
  { value: 'mimo-v2.5', label: 'MiMo V2.5' },
  { value: 'mimo-v2.5-pro', label: 'MiMo V2.5 Pro' },
  { value: 'gpt-4o', label: 'GPT-4o' },
  { value: 'claude-3.5-sonnet', label: 'Claude 3.5 Sonnet' },
];

export default function Header({ title, theme, onToggleTheme, selectedModel, onModelChange }: HeaderProps) {
  return (
    <header className="h-14 flex items-center justify-between px-5 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 shrink-0">
      <div className="flex items-center gap-3 min-w-0">
        <Sparkles size={20} className="text-primary-500 shrink-0" />
        <h1 className="text-sm font-semibold text-gray-800 dark:text-gray-200 truncate">{title}</h1>
        {selectedModel && (
          <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 text-xs rounded-full
                           bg-primary-50 dark:bg-primary-950/30 text-primary-600 dark:text-primary-400">
            {MODELS.find(m => m.value === selectedModel)?.label || selectedModel}
          </span>
        )}
      </div>

      <div className="flex items-center gap-2">
        <select
          value={selectedModel}
          onChange={e => onModelChange(e.target.value)}
          className="text-xs px-2.5 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700
                     bg-gray-50 dark:bg-gray-900 text-gray-700 dark:text-gray-300
                     focus:outline-none focus:ring-2 focus:ring-primary-500 cursor-pointer"
        >
          {MODELS.map(m => (
            <option key={m.value} value={m.value}>{m.label}</option>
          ))}
        </select>

        <button
          onClick={onToggleTheme}
          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>
    </header>
  );
}
