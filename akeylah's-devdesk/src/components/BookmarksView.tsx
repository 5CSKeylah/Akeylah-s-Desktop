import React, { useState } from 'react';
import { 
  Bookmark, Plus, Trash2, Search, ExternalLink, 
  Heart, Filter, Star, Info, X, Globe
} from 'lucide-react';
import { useStore } from '../store';

export default function BookmarksView() {
  const { 
    bookmarks, addBookmark, updateBookmark, deleteBookmark 
  } = useStore();

  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState<boolean>(false);
  const [searchFilter, setSearchFilter] = useState<string>('');

  // Form State
  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [category, setCategory] = useState<'Documentation' | 'GitHub' | 'API' | 'Video' | 'Resource' | 'Tools'>('Documentation');
  const [description, setDescription] = useState('');
  const [tagsString, setTagsString] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !url.trim()) return;

    // Secure URL formatting
    let formattedUrl = url.trim();
    if (!/^https?:\/\//i.test(formattedUrl)) {
      formattedUrl = `https://${formattedUrl}`;
    }

    const tags = tagsString.split(',').map(t => t.trim()).filter(t => t.length > 0);

    addBookmark({
      title: title.trim(),
      url: formattedUrl,
      category,
      description: description.trim(),
      tags,
      isFavorite: false
    });

    // Reset Form
    setTitle('');
    setUrl('');
    setCategory('Documentation');
    setDescription('');
    setTagsString('');
    setShowAddForm(false);
  };

  const filteredBookmarks = bookmarks.filter((bookmark) => {
    const matchesCategory = activeCategory === 'all' || bookmark.category === activeCategory;
    const matchesFavorite = !showFavoritesOnly || bookmark.isFavorite;
    const matchesSearch = bookmark.title.toLowerCase().includes(searchFilter.toLowerCase()) || 
                          bookmark.description.toLowerCase().includes(searchFilter.toLowerCase()) ||
                          bookmark.url.toLowerCase().includes(searchFilter.toLowerCase());
    return matchesCategory && matchesFavorite && matchesSearch;
  });

  const categories = ["all", "Documentation", "GitHub", "API", "Video", "Resource", "Tools"];

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* View Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border-dark pb-4">
        <div>
          <h1 className="font-display font-bold text-2xl text-white flex items-center gap-2">
            <Bookmark className="text-indigo-400" size={24} /> Bookmarks Console
          </h1>
          <p className="text-gray-400 text-sm mt-1">Save documentation endpoints, repository logs, and developer shortcuts.</p>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-semibold flex items-center gap-2 transition-all cursor-pointer"
        >
          <Plus size={16} /> Bookmark Link
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="p-4 bg-bg-card border border-border-dark rounded-2xl flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          
          {/* Search bar */}
          <div className="relative flex-1 md:flex-initial">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
            <input 
              type="text" 
              placeholder="Search links..."
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              className="bg-bg-input border border-border-dark focus:border-indigo-500 rounded-xl pl-9 pr-4 py-2 text-xs text-gray-200 outline-none w-full md:w-52"
            />
          </div>

          {/* Toggle favorite */}
          <button
            onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition-all cursor-pointer ${
              showFavoritesOnly 
                ? 'bg-amber-500/10 border-amber-500/30 text-amber-400' 
                : 'bg-bg-sidebar border-border-dark text-gray-400 hover:text-gray-200'
            }`}
          >
            <Star size={12} className={showFavoritesOnly ? "fill-amber-400" : ""} /> Favorites Only
          </button>
        </div>

        {/* Categories filters */}
        <div className="flex flex-wrap gap-1.5">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`text-[10px] px-2.5 py-1.5 rounded-lg font-mono border transition-all cursor-pointer uppercase font-bold ${
                activeCategory === cat 
                  ? 'bg-indigo-600 border-indigo-500 text-white' 
                  : 'bg-bg-sidebar border-border-dark text-gray-400 hover:text-gray-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Link creator form dialog */}
      {showAddForm && (
        <div className="p-5 bg-bg-card border border-indigo-500/30 rounded-2xl space-y-4 animate-fade-in relative">
          <button 
            onClick={() => setShowAddForm(false)}
            className="absolute top-4 right-4 text-gray-500 hover:text-gray-300"
          >
            <X size={18} />
          </button>
          <h3 className="text-base font-semibold text-white">Save New Bookmark</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-gray-400">LINK TITLE</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Tailwind CSS config guide"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-bg-input border border-border-dark focus:border-indigo-500 rounded-xl px-3.5 py-2 text-sm text-gray-200 outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-gray-400">ENDPOINT URL</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. tailwindcss.com/docs/v4"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  className="w-full bg-bg-input border border-border-dark focus:border-indigo-500 rounded-xl px-3.5 py-2 text-sm text-gray-200 outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-gray-400">CATEGORY</label>
                <select 
                  value={category}
                  onChange={(e) => setCategory(e.target.value as any)}
                  className="w-full bg-bg-input border border-border-dark focus:border-indigo-500 rounded-xl px-3 py-2 text-sm text-gray-200 outline-none"
                >
                  <option value="Documentation">Documentation Docs</option>
                  <option value="GitHub">GitHub Repo</option>
                  <option value="API">API Gateway</option>
                  <option value="Video">Video Tutorial</option>
                  <option value="Resource">General Resource</option>
                  <option value="Tools">Developer Tool</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-gray-400">TAGS (COMMA SEPARATED)</label>
                <input 
                  type="text" 
                  placeholder="Tailwind, V4, CSS"
                  value={tagsString}
                  onChange={(e) => setTagsString(e.target.value)}
                  className="w-full bg-bg-input border border-border-dark focus:border-indigo-500 rounded-xl px-3.5 py-2 text-sm text-gray-200 outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-mono text-gray-400">LINK OR RESOURCE DESCRIPTION</label>
              <textarea 
                placeholder="Details or references for this shortcut link..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
                className="w-full bg-bg-input border border-border-dark focus:border-indigo-500 rounded-xl px-3.5 py-2 text-sm text-gray-200 outline-none resize-none"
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
                Save Bookmark
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Bookmarks Grid display */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredBookmarks.length === 0 ? (
          <div className="p-8 text-center text-xs text-gray-500 border border-dashed border-border-dark rounded-xl col-span-full">
            No saved bookmarks match this selection.
          </div>
        ) : (
          filteredBookmarks.map((bookmark) => (
            <div 
              key={bookmark.id} 
              className="p-5 bg-bg-card border border-border-dark rounded-2xl flex flex-col justify-between hover:border-white/15 hover:scale-[1.01] transition-all group"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <span className="text-[10px] font-mono bg-white/5 px-2 py-0.5 rounded text-gray-400 font-semibold uppercase tracking-wider">
                    {bookmark.category}
                  </span>
                  
                  <div className="flex items-center gap-1.5">
                    {/* Favorite Heart */}
                    <button
                      onClick={() => updateBookmark(bookmark.id, { isFavorite: !bookmark.isFavorite })}
                      className="text-gray-500 hover:text-amber-400 cursor-pointer p-0.5 rounded hover:bg-white/5"
                    >
                      <Star size={14} className={bookmark.isFavorite ? "fill-amber-400 text-amber-400" : ""} />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`Delete Bookmark "${bookmark.title}"?`)) deleteBookmark(bookmark.id);
                      }}
                      className="text-gray-500 hover:text-rose-500 cursor-pointer p-0.5 rounded hover:bg-white/5"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <div className="mt-4">
                  <a 
                    href={bookmark.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sm font-bold text-gray-100 group-hover:text-indigo-400 hover:underline transition-colors flex items-center gap-1.5 cursor-pointer font-display"
                  >
                    {bookmark.title} <ExternalLink size={12} className="shrink-0" />
                  </a>
                  {bookmark.description && (
                    <p className="text-xs text-gray-400 mt-2 leading-relaxed line-clamp-2 h-9">
                      {bookmark.description}
                    </p>
                  )}
                </div>

                {/* Tags row */}
                {bookmark.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-3">
                    {bookmark.tags.map((tag, idx) => (
                      <span key={idx} className="text-[9px] font-mono text-indigo-400 shrink-0">
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Card Footer URL link */}
              <div className="pt-3 mt-4 border-t border-white/[0.03] flex items-center justify-between text-[10px] font-mono text-gray-500">
                <span className="truncate max-w-[180px]">{bookmark.url}</span>
                <span className="text-indigo-400"><Globe size={12} /></span>
              </div>

            </div>
          ))
        )}
      </div>

    </div>
  );
}
