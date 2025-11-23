import React, { useState, useMemo } from 'react';
import { Note } from '../types.ts';
import { Plus, Trash2, Search, X } from 'lucide-react';

interface SidebarProps {
  notes: Note[];
  activeNoteId: string | null;
  onSelectNote: (id: string) => void;
  onAddNote: () => void;
  onDeleteNote: (id: string, e: React.MouseEvent) => void;
  onCloseSidebar: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  notes,
  activeNoteId,
  onSelectNote,
  onAddNote,
  onDeleteNote,
  onCloseSidebar
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredNotes = useMemo(() => {
    if (!searchQuery) return notes;
    const lowerQuery = searchQuery.toLowerCase();
    return notes.filter(
      (note) =>
        note.title.toLowerCase().includes(lowerQuery) ||
        note.content.toLowerCase().includes(lowerQuery)
    );
  }, [notes, searchQuery]);

  // Sort by updatedAt descending
  const sortedNotes = [...filteredNotes].sort((a, b) => b.updatedAt - a.updatedAt);

  const formatDate = (timestamp: number) => {
    return new Intl.DateTimeFormat('zh-CN', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(timestamp));
  };

  return (
    <div className="flex flex-col h-full bg-gray-50/80 backdrop-blur-sm">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 bg-gray-50">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <span className="bg-primary text-white p-1 rounded text-sm">AI</span>
            灵感笔记
          </h1>
          <button 
            onClick={onCloseSidebar}
            className="md:hidden p-1 hover:bg-gray-200 rounded-md text-gray-500"
          >
            <X size={20} />
          </button>
        </div>
        
        <button
          onClick={onAddNote}
          className="w-full py-2.5 px-4 bg-primary hover:bg-primaryHover text-white rounded-lg shadow-sm flex items-center justify-center gap-2 transition-colors font-medium text-sm"
        >
          <Plus size={18} />
          新建笔记
        </button>
      </div>

      {/* Search */}
      <div className="px-4 py-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
          <input
            type="text"
            placeholder="搜索笔记..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          />
        </div>
      </div>

      {/* Note List */}
      <div className="flex-1 overflow-y-auto px-2">
        {sortedNotes.length === 0 ? (
          <div className="text-center py-10 text-gray-400 text-sm">
            {searchQuery ? '未找到相关笔记' : '还没有笔记，开始写作吧'}
          </div>
        ) : (
          <ul className="space-y-1 pb-4">
            {sortedNotes.map((note) => (
              <li key={note.id}>
                <div
                  onClick={() => onSelectNote(note.id)}
                  className={`
                    group relative p-3 rounded-lg cursor-pointer transition-all duration-200 border border-transparent
                    ${activeNoteId === note.id 
                      ? 'bg-white shadow-sm border-gray-200' 
                      : 'hover:bg-gray-100'
                    }
                  `}
                >
                  <div className="pr-8">
                    <h3 className={`font-medium text-sm mb-1 truncate ${!note.title ? 'text-gray-400 italic' : 'text-gray-800'}`}>
                      {note.title || '无标题笔记'}
                    </h3>
                    <p className="text-xs text-gray-500 truncate h-4 leading-4">
                      {note.content || '无内容...'}
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                        <span className="text-[10px] text-gray-400 font-mono">
                            {formatDate(note.updatedAt)}
                        </span>
                    </div>
                  </div>
                  
                  <button
                    onClick={(e) => onDeleteNote(note.id, e)}
                    className={`
                      absolute right-2 top-3 p-1.5 rounded-md text-gray-400 hover:text-red-600 hover:bg-red-50 transition-opacity
                      ${activeNoteId === note.id ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}
                    `}
                    title="删除笔记"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};