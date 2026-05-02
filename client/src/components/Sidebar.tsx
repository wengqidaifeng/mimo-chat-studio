import { Conversation } from '../types';
import { Plus, Trash2, MessageSquare, Search } from 'lucide-react';
import { useState } from 'react';

interface SidebarProps {
  conversations: Conversation[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onNewChat: () => void;
}

export default function Sidebar({ conversations, activeId, onSelect, onDelete, onNewChat }: SidebarProps) {
  const [search, setSearch] = useState('');

  const filtered = conversations.filter(c =>
    c.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <aside className="w-72 h-full flex flex-col bg-gray-50 dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 shrink-0">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-800">
        <button
          onClick={onNewChat}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl
                     bg-primary-600 hover:bg-primary-700 text-white font-medium text-sm
                     transition-colors duration-200 shadow-sm shadow-primary-600/25"
        >
          <Plus size={18} />
          New Chat
        </button>
      </div>

      {/* Search */}
      {conversations.length > 0 && (
        <div className="px-3 py-2">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search conversations..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-gray-700
                         bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100
                         focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent
                         placeholder:text-gray-400 dark:placeholder:text-gray-500"
            />
          </div>
        </div>
      )}

      {/* Conversation List */}
      <div className="flex-1 overflow-y-auto px-2 py-1">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center px-4">
            <MessageSquare size={32} className="text-gray-300 dark:text-gray-700 mb-3" />
            <p className="text-sm text-gray-400 dark:text-gray-500">
              {search ? 'No matching conversations' : 'No conversations yet'}
            </p>
            {!search && (
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                Start a new chat to begin
              </p>
            )}
          </div>
        ) : (
          filtered.map(conv => (
            <div
              key={conv.id}
              onClick={() => onSelect(conv.id)}
              className={`group flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer mb-0.5
                         transition-colors duration-150
                         ${activeId === conv.id
                           ? 'bg-primary-50 dark:bg-primary-950/30 text-primary-700 dark:text-primary-300'
                           : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300'
                         }`}
            >
              <MessageSquare size={16} className="shrink-0 opacity-60" />
              <span className="flex-1 text-sm truncate">{conv.title}</span>
              <button
                onClick={e => {
                  e.stopPropagation();
                  onDelete(conv.id);
                }}
                className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-gray-200 
                           dark:hover:bg-gray-700 transition-all duration-150"
                title="Delete conversation"
              >
                <Trash2 size={14} className="text-gray-400 hover:text-red-500" />
              </button>
            </div>
          ))
        )}
      </div>

      {/* Footer */}
      <div className="p-3 border-t border-gray-200 dark:border-gray-800">
        <p className="text-xs text-center text-gray-400 dark:text-gray-500">
          MiMo Chat Studio v1.0
        </p>
      </div>
    </aside>
  );
}
