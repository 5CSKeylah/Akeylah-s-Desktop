import { useState } from 'react';
import { 
  BookOpen, Plus, Trash2, Folder, Tag, Search, 
  ChevronRight, Edit3, Eye, FileText, Check, Save, X, Sparkles
} from 'lucide-react';
import { useStore } from '../store';
import { Note } from '../types';

export default function NotesView() {
  const { 
    notes, addNote, updateNote, deleteNote 
  } = useStore();

  const [activeFolder, setActiveFolder] = useState<string>('all');
  const [activeTag, setActiveTag] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  const [selectedNote, setSelectedNote] = useState<Note | null>(notes[0] || null);
  const [isEditing, setIsEditing] = useState<boolean>(false);

  // Edit State
  const [editTitle, setEditTitle] = useState('');
  const [editFolder, setEditFolder] = useState('General');
  const [editContent, setEditContent] = useState('');
  const [editTagsString, setEditTagsString] = useState('');

  const folders = ["all", "Ideas", "Work", "Personal", "General"];
  
  // Extract all unique tags
  const allTags = Array.from(new Set(notes.flatMap(n => n.tags)));

  const handleCreateNote = () => {
    const newNote = {
      title: 'Untitled Note',
      content: '# Untitled Note\n\nWrite some markdown content here...',
      folder: activeFolder === 'all' ? 'General' : activeFolder,
      tags: []
    };
    addNote(newNote);
    // Find the newly created note and select it
    // Wait, since addNote creates an id with Date.now(), we can select the newly added note by taking the updated list
    setTimeout(() => {
      const latest = useStore.getState().notes;
      const created = latest[latest.length - 1];
      if (created) {
        setSelectedNote(created);
        startEditing(created);
      }
    }, 50);
  };

  const startEditing = (note: Note) => {
    setEditTitle(note.title);
    setEditFolder(note.folder);
    setEditContent(note.content);
    setEditTagsString(note.tags.join(', '));
    setIsEditing(true);
  };

  const handleSaveNote = () => {
    if (!selectedNote) return;

    const parsedTags = editTagsString
      .split(',')
      .map(t => t.trim())
      .filter(t => t.length > 0);

    updateNote(selectedNote.id, {
      title: editTitle || 'Untitled Note',
      content: editContent,
      folder: editFolder,
      tags: parsedTags
    });

    const updatedNote: Note = {
      ...selectedNote,
      title: editTitle || 'Untitled Note',
      content: editContent,
      folder: editFolder,
      tags: parsedTags,
      updatedAt: new Date().toISOString()
    };

    setSelectedNote(updatedNote);
    setIsEditing(false);
  };

  // Basic regex-based markdown parser to HTML
  const parseMarkdownToHTML = (text: string) => {
    if (!text) return "";
    let html = text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

    // Headings
    html = html.replace(/^# (.*?)$/gm, '<h1 class="text-xl font-bold font-display text-white border-b border-border-dark pb-2 mt-4 mb-2">$1</h1>');
    html = html.replace(/^## (.*?)$/gm, '<h2 class="text-lg font-bold font-display text-white mt-4 mb-2">$1</h2>');
    html = html.replace(/^### (.*?)$/gm, '<h3 class="text-sm font-bold font-display text-white mt-3 mb-1">$1</h3>');

    // Code blocks
    html = html.replace(/```([\s\S]*?)```/gm, '<pre class="bg-bg-dark border border-border-dark p-3 rounded-lg font-mono text-xs text-indigo-300 overflow-x-auto my-3">$1</pre>');
    
    // Inline code
    html = html.replace(/`(.*?)`/g, '<code class="bg-white/5 border border-white/10 px-1 rounded font-mono text-xs text-purple-300">$1</code>');

    // Bold & Italics
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');

    // Bullet Lists
    html = html.replace(/^- (.*?)$/gm, '<li class="ml-4 list-disc text-xs text-gray-300 py-0.5">$1</li>');

    // Line breaks
    html = html.replace(/\n/g, '<br/>');

    return html;
  };

  // Filters Notes
  const filteredNotes = notes.filter((note) => {
    const matchesFolder = activeFolder === 'all' || note.folder === activeFolder;
    const matchesTag = activeTag === 'all' || note.tags.includes(activeTag);
    const matchesSearch = note.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          note.content.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFolder && matchesTag && matchesSearch;
  });

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* View Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border-dark pb-4">
        <div>
          <h1 className="font-display font-bold text-2xl text-white flex items-center gap-2">
            <BookOpen className="text-indigo-400" size={24} /> Knowledge Hub Notes
          </h1>
          <p className="text-gray-400 text-sm mt-1">Document technical logs, SaaS checklists, and code blueprints.</p>
        </div>
        <button
          onClick={handleCreateNote}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-semibold flex items-center gap-2 transition-all cursor-pointer"
        >
          <Plus size={16} /> Create Note
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Left Navigation: Folders and Tag Indexes */}
        <div className="space-y-5">
          {/* Folders List */}
          <div className="p-4 bg-bg-card border border-border-dark rounded-2xl space-y-3">
            <h3 className="text-[11px] font-mono font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
              <Folder size={12} /> Folders
            </h3>
            <div className="space-y-1">
              {folders.map((folder) => (
                <button
                  key={folder}
                  onClick={() => { setActiveFolder(folder); setActiveTag('all'); }}
                  className={`w-full text-left px-3 py-1.5 text-xs rounded-lg font-medium flex items-center justify-between transition-colors cursor-pointer ${
                    activeFolder === folder 
                      ? 'bg-indigo-600/10 border border-indigo-500/20 text-indigo-400 font-bold' 
                      : 'text-gray-400 hover:text-gray-200 hover:bg-white/[0.02] border border-transparent'
                  }`}
                >
                  <span className="truncate">{folder === 'all' ? 'All Folders' : folder}</span>
                  <span className="text-[10px] font-mono text-gray-500">
                    {folder === 'all' ? notes.length : notes.filter(n => n.folder === folder).length}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Tags cloud */}
          <div className="p-4 bg-bg-card border border-border-dark rounded-2xl space-y-3">
            <h3 className="text-[11px] font-mono font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
              <Tag size={12} /> Tags Index
            </h3>
            <div className="flex flex-wrap gap-1.5">
              <button
                onClick={() => setActiveTag('all')}
                className={`text-[10px] px-2.5 py-1 rounded-md font-mono border transition-all cursor-pointer ${
                  activeTag === 'all'
                    ? 'bg-purple-600 border-purple-500 text-white'
                    : 'bg-white/5 border-white/10 text-gray-400 hover:text-white'
                }`}
              >
                #ALL
              </button>
              {allTags.map((tag) => (
                <button
                  key={tag}
                  onClick={() => { setActiveTag(tag); setActiveFolder('all'); }}
                  className={`text-[10px] px-2.5 py-1 rounded-md font-mono border transition-all cursor-pointer ${
                    activeTag === tag
                      ? 'bg-purple-600 border-purple-500 text-white font-semibold'
                      : 'bg-purple-500/10 border border-purple-500/10 text-purple-400 hover:bg-purple-500/20'
                  }`}
                >
                  #{tag}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Middle Column: Notes List */}
        <div className="lg:col-span-1 p-4 bg-bg-card border border-border-dark rounded-2xl flex flex-col h-[600px]">
          
          {/* Quick Notes Filter */}
          <div className="relative mb-4">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <input 
              type="text" 
              placeholder="Search note documents..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-bg-input border border-border-dark focus:border-indigo-500 rounded-xl pl-9 pr-3 py-1.5 text-xs text-gray-200 outline-none"
            />
          </div>

          {/* Notes list scrolling panel */}
          <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 custom-scrollbar">
            {filteredNotes.length === 0 ? (
              <div className="p-8 text-center text-xs text-gray-600">
                No matching documents.
              </div>
            ) : (
              filteredNotes.map((note) => (
                <div
                  key={note.id}
                  onClick={() => { setSelectedNote(note); setIsEditing(false); }}
                  className={`p-3 border rounded-xl hover:bg-white/[0.02] cursor-pointer transition-all ${
                    selectedNote?.id === note.id 
                      ? 'border-indigo-500 bg-indigo-600/[0.03]' 
                      : 'border-border-dark'
                  }`}
                >
                  <h4 className="text-sm font-semibold text-gray-200 truncate">{note.title}</h4>
                  <p className="text-xs text-gray-500 mt-1 line-clamp-1">{note.content.replace(/[#*`\-]/g, '')}</p>
                  <div className="flex items-center justify-between mt-2.5 text-[10px] font-mono text-gray-500">
                    <span>{note.folder}</span>
                    <span>{new Date(note.updatedAt).toLocaleDateString()}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Column: Active Reader / Writer Editor */}
        <div className="lg:col-span-2 p-5 bg-bg-card border border-border-dark rounded-2xl flex flex-col h-[600px] justify-between">
          {selectedNote ? (
            <>
              {/* Note view or edit toggles */}
              <div className="border-b border-border-dark pb-3 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-mono text-indigo-400 font-bold uppercase tracking-wide">
                    {selectedNote.folder} DOCUMENT READER
                  </span>
                  <h2 className="text-lg font-bold text-white mt-1 font-display">
                    {isEditing ? 'Editing Document' : selectedNote.title}
                  </h2>
                </div>

                <div className="flex items-center gap-1.5">
                  {isEditing ? (
                    <>
                      <button 
                        onClick={handleSaveNote}
                        className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer"
                      >
                        <Save size={12} /> Save Doc
                      </button>
                      <button 
                        onClick={() => setIsEditing(false)}
                        className="px-3 py-1.5 bg-white/5 hover:bg-white/10 text-gray-300 rounded-lg text-xs"
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <button 
                        onClick={() => startEditing(selectedNote)}
                        className="p-1.5 text-gray-400 hover:text-amber-400 hover:bg-white/5 rounded-lg transition-all cursor-pointer"
                        title="Edit note"
                      >
                        <Edit3 size={16} />
                      </button>
                      <button 
                        onClick={() => {
                          if (confirm(`Delete the note "${selectedNote.title}"?`)) {
                            deleteNote(selectedNote.id);
                            setSelectedNote(null);
                          }
                        }}
                        className="p-1.5 text-gray-400 hover:text-rose-500 hover:bg-white/5 rounded-lg transition-all cursor-pointer"
                        title="Delete note"
                      >
                        <Trash2 size={16} />
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Note Content Canvas */}
              <div className="flex-1 overflow-y-auto my-4 pr-1 custom-scrollbar">
                {isEditing ? (
                  /* Writer Canvas */
                  <div className="space-y-4 h-full flex flex-col">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono text-gray-400">DOCUMENT TITLE</label>
                        <input 
                          type="text" 
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          className="w-full bg-bg-input border border-border-dark focus:border-indigo-500 rounded-lg px-2.5 py-1.5 text-xs text-gray-200 outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono text-gray-400">FOLDER</label>
                        <select 
                          value={editFolder}
                          onChange={(e) => setEditFolder(e.target.value)}
                          className="w-full bg-bg-input border border-border-dark focus:border-indigo-500 rounded-lg px-2 py-1.5 text-xs text-gray-200 outline-none"
                        >
                          {folders.slice(1).map(f => (
                            <option key={f} value={f}>{f}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-gray-400">TAGS (COMMA SEPARATED)</label>
                      <input 
                        type="text" 
                        value={editTagsString}
                        onChange={(e) => setEditTagsString(e.target.value)}
                        placeholder="SaaS, Micro, Checklist"
                        className="w-full bg-bg-input border border-border-dark focus:border-indigo-500 rounded-lg px-2.5 py-1.5 text-xs text-gray-200 outline-none"
                      />
                    </div>

                    <div className="flex-1 flex flex-col space-y-1">
                      <label className="text-[10px] font-mono text-gray-400">DOCUMENT BODY (MARKDOWN)</label>
                      <textarea 
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        className="w-full flex-1 bg-bg-input border border-border-dark focus:border-indigo-500 rounded-xl p-3 text-xs text-gray-200 outline-none resize-none font-mono"
                      />
                    </div>
                  </div>
                ) : (
                  /* Reader Canvas */
                  <div className="space-y-4">
                    {/* Tags row */}
                    {selectedNote.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {selectedNote.tags.map((t, idx) => (
                          <span key={idx} className="text-[10px] bg-indigo-500/10 text-indigo-400 px-2.5 py-0.5 rounded-full font-mono">
                            #{t}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Styled Markdown block */}
                    <div 
                      className="text-xs text-gray-300 leading-relaxed font-sans space-y-3.5"
                      dangerouslySetInnerHTML={{ __html: parseMarkdownToHTML(selectedNote.content) }}
                    ></div>
                  </div>
                )}
              </div>

              {/* Reader status bar */}
              <div className="pt-2 border-t border-border-dark text-[10px] font-mono text-gray-500 flex items-center justify-between">
                <span>Last compiled: {new Date(selectedNote.updatedAt).toLocaleString()}</span>
                <span className="text-indigo-400 flex items-center gap-1"><Sparkles size={11} /> Markdown Enabled</span>
              </div>
            </>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center">
              <FileText className="text-gray-600 mb-2" size={32} />
              <h4 className="text-sm font-semibold text-gray-300">No Document Opened</h4>
              <p className="text-xs text-gray-500 max-w-xs mt-1">Select an active document draft on the left index or tap 'Create Note' to spin up a new draft.</p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
