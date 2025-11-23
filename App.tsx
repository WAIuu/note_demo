import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar.tsx';
import { Editor } from './components/Editor.tsx';
import { Note } from './types.ts';
import { v4 as uuidv4 } from 'uuid';
import { Menu } from 'lucide-react';

// Helper to generate a blank note
const createNewNote = (): Note => ({
  id: uuidv4(),
  title: '',
  content: '',
  updatedAt: Date.now(),
});

const App: React.FC = () => {
  // State
  const [notes, setNotes] = useState<Note[]>(() => {
    const saved = localStorage.getItem('inspo-notes');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Persist notes
  useEffect(() => {
    localStorage.setItem('inspo-notes', JSON.stringify(notes));
  }, [notes]);

  // Initialize with one note if empty
  useEffect(() => {
    if (notes.length === 0) {
      const newNote = createNewNote();
      setNotes([newNote]);
      setActiveNoteId(newNote.id);
    }
  }, [notes.length]);

  const activeNote = notes.find((n) => n.id === activeNoteId) || notes[0];

  // Handlers
  const handleAddNote = () => {
    const newNote = createNewNote();
    setNotes([newNote, ...notes]);
    setActiveNoteId(newNote.id);
    // On mobile, close sidebar after creating
    if (window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  };

  const handleDeleteNote = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const newNotes = notes.filter((n) => n.id !== id);
    setNotes(newNotes);
    if (activeNoteId === id) {
      setActiveNoteId(newNotes.length > 0 ? newNotes[0].id : null);
    }
  };

  const handleUpdateNote = (key: keyof Note, value: string) => {
    if (!activeNote) return;
    
    const updatedNote = { 
      ...activeNote, 
      [key]: value, 
      updatedAt: Date.now() 
    };

    const updatedNotes = notes.map((note) => 
      note.id === activeNote.id ? updatedNote : note
    );

    setNotes(updatedNotes);
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-gray-100 text-gray-900">
      {/* Mobile Sidebar Toggle Overlay */}
      {!isSidebarOpen && (
        <button 
          onClick={() => setIsSidebarOpen(true)}
          className="absolute top-4 left-4 z-20 p-2 bg-white rounded-md shadow-md md:hidden hover:bg-gray-50"
        >
          <Menu size={20} className="text-gray-600" />
        </button>
      )}

      {/* Sidebar */}
      <div 
        className={`
          fixed inset-y-0 left-0 z-30 w-80 bg-gray-50 border-r border-gray-200 transform transition-transform duration-200 ease-in-out
          ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          md:relative md:translate-x-0 md:flex md:flex-col
        `}
      >
        <Sidebar 
          notes={notes}
          activeNoteId={activeNoteId}
          onSelectNote={(id) => {
            setActiveNoteId(id);
            if (window.innerWidth < 768) setIsSidebarOpen(false);
          }}
          onAddNote={handleAddNote}
          onDeleteNote={handleDeleteNote}
          onCloseSidebar={() => setIsSidebarOpen(false)}
        />
      </div>

      {/* Main Editor Area */}
      <main className="flex-1 flex flex-col h-full w-full bg-white relative">
        {activeNote ? (
          <Editor 
            note={activeNote} 
            onUpdate={handleUpdateNote} 
          />
        ) : (
          <div className="flex items-center justify-center h-full text-gray-400">
            <p>没有选择任何笔记</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;