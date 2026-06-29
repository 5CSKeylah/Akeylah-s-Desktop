import React, { useState } from 'react';
import { 
  Code2, Plus, Trash2, Search, Copy, Check, 
  Sparkles, Info, X, Save, Edit3
} from 'lucide-react';
import { useStore } from '../store';

export default function ComponentLibraryView() {
  const { 
    snippets, addSnippet, deleteSnippet, updateSnippet 
  } = useStore();

  const [searchFilter, setSearchFilter] = useState<string>('');
  const [activeLangFilter, setActiveLangFilter] = useState<string>('all');
  
  // Clipboard states
  const [copiedSnippetId, setCopiedSnippetId] = useState<string | null>(null);

  // Form State
  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState('');
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('react');
  const [description, setDescription] = useState('');
  const [tagsString, setTagsString] = useState('');

  const handleCopyCode = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSnippetId(id);
    setTimeout(() => {
      setCopiedSnippetId(null);
    }, 2000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !code.trim()) return;

    const tags = tagsString.split(',').map(t => t.trim()).filter(t => t.length > 0);

    addSnippet({
      title: title.trim(),
      code: code.trim(),
      language,
      description: description.trim(),
      tags
    });

    // Reset Form
    setTitle('');
    setCode('');
    setLanguage('react');
    setDescription('');
    setTagsString('');
    setShowAddForm(false);
  };

  // Filter snippets
  const filteredSnippets = snippets.filter((snip) => {
    const matchesLang = activeLangFilter === 'all' || snip.language === activeLangFilter;
    const matchesSearch = snip.title.toLowerCase().includes(searchFilter.toLowerCase()) || 
                          snip.description.toLowerCase().includes(searchFilter.toLowerCase()) || 
                          snip.code.toLowerCase().includes(searchFilter.toLowerCase());
    return matchesLang && matchesSearch;
  });

  // Extract unique languages present in snippets
  const languages = ["all", "react", "typescript", "javascript", "css", "html", "sql", "python", "shell"];

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* View Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border-dark pb-4">
        <div>
          <h1 className="font-display font-bold text-2xl text-white flex items-center gap-2">
            <Code2 className="text-indigo-400" size={24} /> Component Library
          </h1>
          <p className="text-gray-400 text-sm mt-1">Reusable code modules, hooks, structures, and styling tokens.</p>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-semibold flex items-center gap-2 transition-all cursor-pointer"
        >
          <Plus size={16} /> Save Code Snippet
        </button>
      </div>

      {/* Filter toolbar */}
      <div className="p-4 bg-bg-card border border-border-dark rounded-2xl flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-64">
          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
          <input 
            type="text" 
            placeholder="Search code library..."
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            className="bg-bg-input border border-border-dark focus:border-indigo-500 rounded-xl pl-9 pr-4 py-2 text-xs text-gray-200 outline-none w-full"
          />
        </div>

        {/* Language select buttons */}
        <div className="flex flex-wrap gap-1.5 justify-end">
          {languages.map(lang => (
            <button
              key={lang}
              onClick={() => setActiveLangFilter(lang)}
              className={`text-[10px] px-2.5 py-1.5 rounded-lg font-mono border transition-all cursor-pointer font-bold uppercase ${
                activeLangFilter === lang 
                  ? 'bg-indigo-600 border-indigo-500 text-white' 
                  : 'bg-bg-sidebar border-border-dark text-gray-400 hover:text-gray-200'
              }`}
            >
              {lang}
            </button>
          ))}
        </div>
      </div>

      {/* Create New Snippet Form */}
      {showAddForm && (
        <div className="p-5 bg-bg-card border border-indigo-500/30 rounded-2xl space-y-4 animate-fade-in relative">
          <button 
            onClick={() => setShowAddForm(false)}
            className="absolute top-4 right-4 text-gray-500 hover:text-gray-300"
          >
            <X size={18} />
          </button>
          <h3 className="text-base font-semibold text-white">Save Code Snippet</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-gray-400">SNIPPET TITLE</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. useLocalStorage Custom Hook"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-bg-input border border-border-dark focus:border-indigo-500 rounded-xl px-3.5 py-2 text-sm text-gray-200 outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-gray-400">LANGUAGE</label>
                <select 
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full bg-bg-input border border-border-dark focus:border-indigo-500 rounded-xl px-3 py-2 text-sm text-gray-200 outline-none"
                >
                  <option value="react">React (JSX/TSX)</option>
                  <option value="typescript">TypeScript</option>
                  <option value="javascript">JavaScript</option>
                  <option value="css">Tailwind / CSS</option>
                  <option value="html">HTML Structure</option>
                  <option value="sql">SQL Script</option>
                  <option value="python">Python</option>
                  <option value="shell">Bash Shell</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-gray-400">DESCRIPTION</label>
                <input 
                  type="text" 
                  placeholder="Summarize the core utility of this snippet..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-bg-input border border-border-dark focus:border-indigo-500 rounded-xl px-3.5 py-2 text-sm text-gray-200 outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-gray-400">TAGS (COMMA SEPARATED)</label>
                <input 
                  type="text" 
                  placeholder="React, Hook, Storage"
                  value={tagsString}
                  onChange={(e) => setTagsString(e.target.value)}
                  className="w-full bg-bg-input border border-border-dark focus:border-indigo-500 rounded-xl px-3.5 py-2 text-sm text-gray-200 outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-mono text-gray-400">SOURCE CODE</label>
              <textarea 
                placeholder="Paste code snippet here..."
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                rows={8}
                className="w-full bg-bg-input border border-border-dark focus:border-indigo-500 rounded-xl p-3 text-xs text-gray-200 outline-none font-mono resize-y"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button 
                type="button" 
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2 bg-white/5 hover:bg-white/10 text-gray-300 rounded-xl text-sm"
              >
                Cancel
              </button>
              <button 
                type="submit"
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-semibold cursor-pointer"
              >
                Save Code Snippet
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Snippet display cards */}
      <div className="space-y-6">
        {filteredSnippets.length === 0 ? (
          <div className="p-8 text-center text-xs text-gray-500 border border-dashed border-border-dark rounded-xl">
            No snippets found matching this selection.
          </div>
        ) : (
          filteredSnippets.map((snippet) => (
            <div 
              key={snippet.id} 
              className="p-5 bg-bg-card border border-border-dark rounded-2xl space-y-4 shadow-xl"
            >
              
              {/* Card Header controls */}
              <div className="flex items-start justify-between flex-wrap gap-4 border-b border-white/[0.04] pb-3">
                <div>
                  <h3 className="text-base font-bold text-gray-100 font-display">{snippet.title}</h3>
                  <p className="text-xs text-gray-400 mt-1">{snippet.description}</p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono bg-indigo-500/10 border border-indigo-500/10 text-indigo-400 px-2.5 py-0.5 rounded uppercase font-bold">
                    {snippet.language}
                  </span>

                  <button
                    onClick={() => handleCopyCode(snippet.id, snippet.code)}
                    className="p-1.5 bg-white/5 border border-white/10 hover:bg-white/10 text-gray-300 hover:text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    {copiedSnippetId === snippet.id ? (
                      <>
                        <Check size={14} className="text-emerald-400" />
                        <span className="text-[10px] font-mono text-emerald-400">COPIED!</span>
                      </>
                    ) : (
                      <>
                        <Copy size={14} />
                        <span className="text-[10px] font-mono">COPY</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => {
                      if (confirm(`Delete the snippet "${snippet.title}"?`)) deleteSnippet(snippet.id);
                    }}
                    className="p-1.5 hover:bg-rose-500/10 text-gray-500 hover:text-rose-400 rounded-lg transition-colors cursor-pointer"
                    title="Delete snippet"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              {/* Code Editor view box */}
              <div className="relative">
                <pre className="bg-bg-dark border border-border-dark p-4 rounded-xl font-mono text-xs text-indigo-300 overflow-x-auto leading-relaxed max-h-64 scrollbar-thin">
                  <code>{snippet.code}</code>
                </pre>
              </div>

              {/* Tags row */}
              {snippet.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {snippet.tags.map((tag, i) => (
                    <span key={i} className="text-[10px] bg-white/5 border border-white/5 text-gray-400 px-2.5 py-0.5 rounded font-mono">
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

            </div>
          ))
        )}
      </div>

    </div>
  );
}
