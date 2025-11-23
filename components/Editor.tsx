import React, { useState, useCallback } from 'react';
import { Note } from '../types.ts';
import { Sparkles, Loader2, Wand2, AlignLeft, Check } from 'lucide-react';
import { generateTextImprovement } from '../services/geminiService.ts';

interface EditorProps {
  note: Note;
  onUpdate: (key: keyof Note, value: string) => void;
}

export const Editor: React.FC<EditorProps> = ({ note, onUpdate }) => {
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiMode, setAiMode] = useState<'menu' | 'result' | null>(null);
  const [aiResult, setAiResult] = useState('');

  const handleAiAction = async (promptType: 'polish' | 'summarize' | 'continue') => {
    if (!note.content.trim()) return;

    setIsAiLoading(true);
    setAiMode('result');
    setAiResult(''); // Clear previous

    try {
      const result = await generateTextImprovement(note.content, promptType);
      setAiResult(result);
    } catch (error) {
      setAiResult('AI 服务暂时不可用，请稍后再试。');
      console.error(error);
    } finally {
      setIsAiLoading(false);
    }
  };

  const applyAiResult = () => {
    if (aiResult) {
      // Simple append logic for now, in a real app we might want replace or insert at cursor
      // Here we replace content for polish, append for others? 
      // Let's keep it simple: if polish -> replace. if summarize -> append.
      
      // For UX simplicity in this demo: Just append/replace based on user intent usually handled by complex modals.
      // Let's just append it to the bottom for safety so user doesn't lose text.
      const newContent = note.content + "\n\n--- AI 生成的内容 ---\n" + aiResult;
      onUpdate('content', newContent);
      setAiMode(null);
      setAiResult('');
    }
  };

  const replaceWithAiResult = () => {
      if (aiResult) {
          onUpdate('content', aiResult);
          setAiMode(null);
          setAiResult('');
      }
  }

  return (
    <div className="flex flex-col h-full w-full max-w-4xl mx-auto">
      {/* Toolbar / Header */}
      <div className="px-8 pt-6 pb-4 flex items-center justify-between sticky top-0 bg-white/95 backdrop-blur z-10">
        <div className="text-xs text-gray-400 font-mono">
           最后编辑: {new Date(note.updatedAt).toLocaleString('zh-CN')}
        </div>
        
        <div className="relative group">
          <button 
            className={`
                flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-all
                ${aiMode ? 'bg-indigo-100 text-indigo-700' : 'bg-gray-100 text-gray-600 hover:bg-indigo-50 hover:text-indigo-600'}
            `}
            onClick={() => setAiMode(aiMode ? null : 'menu')}
            disabled={!note.content.trim()}
          >
            {isAiLoading ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
            AI 助手
          </button>

          {/* AI Menu Dropdown */}
          {aiMode === 'menu' && (
            <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden p-1 z-50 animate-in fade-in zoom-in-95 duration-100">
              <div className="text-xs font-semibold text-gray-400 px-3 py-2 uppercase tracking-wider">AI 工具</div>
              <button 
                onClick={() => handleAiAction('polish')}
                className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 rounded-lg flex items-center gap-2"
              >
                <Wand2 size={14} /> 润色文案
              </button>
              <button 
                onClick={() => handleAiAction('summarize')}
                className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 rounded-lg flex items-center gap-2"
              >
                <AlignLeft size={14} /> 生成摘要
              </button>
              <button 
                onClick={() => handleAiAction('continue')}
                className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 rounded-lg flex items-center gap-2"
              >
                <Sparkles size={14} /> 续写内容
              </button>
            </div>
          )}
        </div>
      </div>

      {/* AI Result Card (Floating) */}
      {aiMode === 'result' && (
        <div className="mx-8 mb-6 p-4 bg-indigo-50 border border-indigo-100 rounded-xl shadow-sm relative">
            <h4 className="text-indigo-800 font-semibold text-sm mb-2 flex items-center gap-2">
                {isAiLoading ? (
                    <>
                        <Loader2 size={14} className="animate-spin" /> 正在思考...
                    </>
                ) : (
                    <>
                        <Sparkles size={14} /> AI 建议
                    </>
                )}
            </h4>
            
            <div className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap min-h-[60px]">
                {isAiLoading ? '正在分析您的笔记内容...' : aiResult}
            </div>

            {!isAiLoading && aiResult && (
                <div className="flex gap-2 mt-3 justify-end">
                    <button 
                        onClick={() => setAiMode(null)}
                        className="px-3 py-1.5 text-xs font-medium text-gray-500 hover:text-gray-700"
                    >
                        取消
                    </button>
                    <button 
                        onClick={replaceWithAiResult}
                        className="px-3 py-1.5 text-xs font-medium bg-white text-indigo-600 border border-indigo-200 rounded-lg hover:bg-indigo-50"
                    >
                        替换原文
                    </button>
                    <button 
                        onClick={applyAiResult}
                        className="px-3 py-1.5 text-xs font-medium bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center gap-1"
                    >
                        <Check size={12} /> 插入底部
                    </button>
                </div>
            )}
        </div>
      )}

      <div className="flex-1 overflow-y-auto px-8 pb-20 scrollbar-hide">
        {/* Title Input */}
        <input
          type="text"
          value={note.title}
          onChange={(e) => onUpdate('title', e.target.value)}
          placeholder="输入标题..."
          className="w-full text-4xl font-bold text-gray-800 placeholder-gray-300 border-none focus:outline-none focus:ring-0 bg-transparent py-4"
        />

        {/* Content Textarea */}
        <textarea
          value={note.content}
          onChange={(e) => onUpdate('content', e.target.value)}
          placeholder="在此输入内容，或者使用 AI 辅助写作..."
          className="w-full h-[calc(100%-100px)] resize-none text-lg text-gray-600 leading-relaxed placeholder-gray-300 border-none focus:outline-none focus:ring-0 bg-transparent mt-4"
          style={{ minHeight: '60vh' }}
        />
      </div>
    </div>
  );
};