import React, { useState } from 'react';
import { 
  Search, Plus, CheckSquare, Clock, BookOpen, 
  Bookmark, GraduationCap, FolderGit2, Code2, Sparkles, ExternalLink, Calendar, AlertTriangle
} from 'lucide-react';
import { useStore } from '../store';

export default function DashboardView() {
  const { 
    projects, tasks, notes, bookmarks, snippets, learningTopics,
    globalSearch, setSearch, setTab, updateTask, addTask, addProject
  } = useStore();

  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [quickProjectName, setQuickProjectName] = useState('');
  const [showQuickProjectForm, setShowQuickProjectForm] = useState(false);

  const pendingTasks = tasks.filter(t => t.status !== 'Done');
  const completedTasksCount = tasks.filter(t => t.status === 'Done').length;
  
  // Date calculations
  const todayStr = new Date().toISOString().split('T')[0];
  const todayTasks = tasks.filter(t => t.dueDate === todayStr && t.status !== 'Done');

  // Fast search filter
  const isSearchActive = globalSearch.trim().length > 0;
  
  const searchResults = {
    projects: projects.filter(p => p.name.toLowerCase().includes(globalSearch.toLowerCase()) || p.description.toLowerCase().includes(globalSearch.toLowerCase())),
    tasks: tasks.filter(t => t.title.toLowerCase().includes(globalSearch.toLowerCase()) || t.description.toLowerCase().includes(globalSearch.toLowerCase())),
    notes: notes.filter(n => n.title.toLowerCase().includes(globalSearch.toLowerCase()) || n.content.toLowerCase().includes(globalSearch.toLowerCase())),
    bookmarks: bookmarks.filter(b => b.title.toLowerCase().includes(globalSearch.toLowerCase()) || b.description.toLowerCase().includes(globalSearch.toLowerCase())),
    snippets: snippets.filter(s => s.title.toLowerCase().includes(globalSearch.toLowerCase()) || s.description.toLowerCase().includes(globalSearch.toLowerCase()))
  };

  const totalResults = searchResults.projects.length + searchResults.tasks.length + searchResults.notes.length + searchResults.bookmarks.length + searchResults.snippets.length;

  const handleQuickTaskAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    addTask({
      projectId: '',
      title: newTaskTitle.trim(),
      description: 'Quick dashboard-created task',
      dueDate: todayStr,
      priority: 'Medium',
      status: 'To Do'
    });
    setNewTaskTitle('');
  };

  const handleQuickProjectAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickProjectName.trim()) return;
    addProject({
      name: quickProjectName.trim(),
      description: 'Quick project draft from dashboard.',
      status: 'Planning',
      deadline: new Date(Date.now() + 14 * 24 * 3600 * 1000).toISOString().split('T')[0],
      priority: 'Medium',
      progress: 0
    });
    setQuickProjectName('');
    setShowQuickProjectForm(false);
  };

  // Render search results if search is active
  if (isSearchActive) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border-dark pb-4">
          <div>
            <h1 className="font-display font-bold text-2xl text-white">Global Search</h1>
            <p className="text-gray-400 text-sm mt-1">Found {totalResults} matches for "{globalSearch}"</p>
          </div>
          <button 
            onClick={() => setSearch('')}
            className="px-3 py-1.5 bg-white/5 border border-white/10 hover:bg-white/10 text-gray-300 rounded-lg text-xs cursor-pointer transition-colors"
          >
            Clear Search
          </button>
        </div>

        {totalResults === 0 ? (
          <div className="p-12 text-center bg-bg-card border border-border-dark rounded-2xl">
            <AlertTriangle className="mx-auto text-amber-500 mb-3" size={32} />
            <h3 className="text-lg font-medium text-white">No matches found</h3>
            <p className="text-gray-400 text-sm max-w-sm mx-auto mt-1">We couldn't find any projects, tasks, notes, bookmarks, or code snippets matching your query.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Projects */}
            {searchResults.projects.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-xs font-mono font-bold tracking-wider uppercase text-indigo-400 flex items-center gap-1.5">
                  <FolderGit2 size={14} /> Projects ({searchResults.projects.length})
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {searchResults.projects.map(p => (
                    <div 
                      key={p.id} 
                      onClick={() => { setTab('projects'); setSearch(''); }}
                      className="p-4 bg-bg-card border border-border-dark hover:border-indigo-500/30 rounded-xl cursor-pointer transition-all duration-150"
                    >
                      <h4 className="text-sm font-semibold text-white">{p.name}</h4>
                      <p className="text-xs text-gray-400 mt-1 line-clamp-1">{p.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tasks */}
            {searchResults.tasks.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-xs font-mono font-bold tracking-wider uppercase text-amber-400 flex items-center gap-1.5">
                  <CheckSquare size={14} /> Tasks ({searchResults.tasks.length})
                </h3>
                <div className="bg-bg-card border border-border-dark rounded-xl divide-y divide-border-dark">
                  {searchResults.tasks.map(t => (
                    <div 
                      key={t.id} 
                      onClick={() => { setTab('tasks'); setSearch(''); }}
                      className="p-3 hover:bg-white/[0.02] cursor-pointer flex items-center justify-between transition-colors"
                    >
                      <div className="overflow-hidden">
                        <span className="text-sm text-gray-200 block truncate">{t.title}</span>
                        <span className="text-xs text-gray-500 font-mono">Due: {t.dueDate}</span>
                      </div>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono ${
                        t.status === 'Done' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'
                      }`}>
                        {t.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Notes */}
            {searchResults.notes.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-xs font-mono font-bold tracking-wider uppercase text-purple-400 flex items-center gap-1.5">
                  <BookOpen size={14} /> Notes ({searchResults.notes.length})
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {searchResults.notes.map(n => (
                    <div 
                      key={n.id} 
                      onClick={() => { setTab('notes'); setSearch(''); }}
                      className="p-4 bg-bg-card border border-border-dark hover:border-purple-500/30 rounded-xl cursor-pointer transition-all duration-150"
                    >
                      <h4 className="text-sm font-semibold text-white">{n.title}</h4>
                      <div className="flex gap-1.5 mt-2 overflow-hidden">
                        <span className="text-[10px] bg-white/5 border border-white/10 px-2 py-0.5 rounded-full text-gray-400 font-mono">{n.folder}</span>
                        {n.tags.slice(0, 2).map((t, i) => (
                          <span key={i} className="text-[10px] bg-purple-500/10 text-purple-400 px-2 py-0.5 rounded-full">#{t}</span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Bookmarks */}
            {searchResults.bookmarks.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-xs font-mono font-bold tracking-wider uppercase text-emerald-400 flex items-center gap-1.5">
                  <Bookmark size={14} /> Bookmarks ({searchResults.bookmarks.length})
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {searchResults.bookmarks.map(b => (
                    <a 
                      key={b.id} 
                      href={b.url}
                      target="_blank"
                      rel="noreferrer"
                      className="p-4 bg-bg-card border border-border-dark hover:border-emerald-500/30 rounded-xl cursor-pointer transition-all duration-150 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-sm font-semibold text-white truncate">{b.title}</h4>
                          <ExternalLink size={12} className="text-gray-500 shrink-0" />
                        </div>
                        <p className="text-xs text-gray-400 mt-1 line-clamp-1">{b.description}</p>
                      </div>
                      <span className="text-[10px] text-emerald-400 mt-2 block font-mono truncate">{b.url}</span>
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Snippets */}
            {searchResults.snippets.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-xs font-mono font-bold tracking-wider uppercase text-sky-400 flex items-center gap-1.5">
                  <Code2 size={14} /> Component Library ({searchResults.snippets.length})
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {searchResults.snippets.map(s => (
                    <div 
                      key={s.id} 
                      onClick={() => { setTab('components'); setSearch(''); }}
                      className="p-4 bg-bg-card border border-border-dark hover:border-sky-500/30 rounded-xl cursor-pointer transition-all duration-150"
                    >
                      <h4 className="text-sm font-semibold text-white">{s.title}</h4>
                      <p className="text-xs text-gray-400 mt-1 line-clamp-1">{s.description}</p>
                      <span className="inline-block text-[10px] bg-sky-500/10 text-sky-400 px-2 py-0.5 rounded-full font-mono mt-2">{s.language}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Info Area */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-indigo-900/10 via-purple-900/5 to-transparent p-6 border border-border-dark rounded-2xl">
        <div>
          <h1 className="font-display font-extrabold text-2xl tracking-tight text-white flex items-center gap-2">
            Welcome back, Akeylah <Sparkles className="text-indigo-400 animate-pulse" size={22} />
          </h1>
          <p className="text-gray-400 text-sm mt-1 max-w-xl">
            Here's the pulse of your workspace. You have <span className="text-indigo-300 font-bold font-mono">{pendingTasks.length} pending tasks</span> across <span className="text-purple-300 font-bold font-mono">{projects.length} active projects</span>.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="px-4 py-2.5 bg-bg-sidebar border border-border-dark rounded-xl flex items-center gap-2.5">
            <Clock size={16} className="text-indigo-400" />
            <div className="text-right">
              <span className="block text-xs font-mono text-gray-500">SYSTEM DATE</span>
              <span className="text-xs font-mono text-gray-200 font-semibold">{todayStr}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Grid Layout Container */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Projects & Today's Tasks */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Active Projects Container */}
          <div className="p-5 bg-bg-card border border-border-dark rounded-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-white flex items-center gap-2 font-display">
                <FolderGit2 size={18} className="text-indigo-400" /> Active Projects
              </h2>
              <button 
                onClick={() => setTab('projects')}
                className="text-xs text-indigo-400 hover:text-indigo-300 font-medium cursor-pointer"
              >
                Manage Projects
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {projects.slice(0, 4).map(project => (
                <div 
                  key={project.id} 
                  onClick={() => setTab('projects')}
                  className="p-4 bg-white/[0.01] hover:bg-white/[0.03] border border-border-dark hover:border-indigo-500/20 rounded-xl transition-all duration-150 group cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold text-gray-100 truncate group-hover:text-indigo-300 transition-colors">{project.name}</h3>
                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                      project.priority === 'High' ? 'bg-rose-500/10 text-rose-400' :
                      project.priority === 'Medium' ? 'bg-amber-500/10 text-amber-400' : 'bg-gray-500/10 text-gray-400'
                    }`}>
                      {project.priority}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 mt-2 line-clamp-2 h-8 leading-relaxed">{project.description}</p>
                  
                  {/* Progress indicators */}
                  <div className="mt-4 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-mono text-gray-500">
                      <span>PROGRESS</span>
                      <span className="text-gray-300 font-bold">{project.progress}%</span>
                    </div>
                    <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-indigo-500 rounded-full transition-all duration-500" 
                        style={{ width: `${project.progress}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Today's Tasks */}
          <div className="p-5 bg-bg-card border border-border-dark rounded-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-white flex items-center gap-2 font-display">
                <CheckSquare size={18} className="text-amber-400" /> Today's Focus
              </h2>
              <span className="text-xs font-mono text-gray-500 font-medium">Due Today: {todayTasks.length}</span>
            </div>

            {/* Quick Add Task Form */}
            <form onSubmit={handleQuickTaskAdd} className="flex gap-2">
              <input 
                type="text" 
                placeholder="Add a fast focus task for today..."
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                className="flex-1 bg-bg-input border border-border-dark focus:border-indigo-500 rounded-xl px-3.5 py-2 text-sm text-gray-200 placeholder-gray-500 outline-none transition-all"
              />
              <button 
                type="submit"
                className="p-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl transition-colors cursor-pointer flex items-center justify-center shrink-0"
              >
                <Plus size={18} />
              </button>
            </form>

            <div className="space-y-2 max-h-60 overflow-y-auto">
              {todayTasks.length === 0 ? (
                <div className="p-6 text-center text-gray-500 text-xs border border-dashed border-border-dark rounded-xl">
                  No pending tasks due today. Use the form above to add a fast task or plan your day!
                </div>
              ) : (
                todayTasks.map(task => (
                  <div 
                    key={task.id} 
                    className="p-3 bg-white/[0.01] border border-border-dark hover:border-white/10 rounded-xl flex items-center justify-between gap-3 group transition-all"
                  >
                    <div className="flex items-center gap-3 overflow-hidden">
                      <input 
                        type="checkbox"
                        checked={task.status === 'Done'}
                        onChange={() => updateTask(task.id, { status: 'Done', completedDate: todayStr })}
                        className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 bg-bg-input border-border-dark shrink-0 cursor-pointer"
                      />
                      <span className="text-sm text-gray-200 truncate group-hover:text-white transition-colors">{task.title}</span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[10px] font-mono text-gray-500">
                        {projects.find(p => p.id === task.projectId)?.name.split(' ')[0] || 'General'}
                      </span>
                      <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded-full ${
                        task.priority === 'High' ? 'bg-rose-500/10 text-rose-400' :
                        task.priority === 'Medium' ? 'bg-amber-500/10 text-amber-400' : 'bg-gray-500/10 text-gray-400'
                      }`}>
                        {task.priority}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

        {/* Right Column: Learning Tracker & Recent Notes / Bookmarks */}
        <div className="space-y-6">
          
          {/* Learning Tracker Bento Box */}
          <div className="p-5 bg-bg-card border border-border-dark rounded-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-white flex items-center gap-2 font-display">
                <GraduationCap size={18} className="text-purple-400" /> Learning Pulse
              </h2>
              <button 
                onClick={() => setTab('learning')}
                className="text-xs text-purple-400 hover:text-purple-300 font-medium cursor-pointer"
              >
                View Tracker
              </button>
            </div>

            <div className="space-y-3">
              {learningTopics.slice(0, 3).map(topic => (
                <div key={topic.id} className="p-3.5 bg-white/[0.01] border border-border-dark rounded-xl space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-gray-200 truncate pr-2">{topic.name}</span>
                    <span className="text-purple-400 shrink-0 bg-purple-500/10 px-1.5 py-0.5 rounded text-[10px] font-mono">{topic.level}</span>
                  </div>
                  
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[10px] font-mono text-gray-500">
                      <span>PROGRESS</span>
                      <span className="text-gray-300 font-semibold">{topic.progress}%</span>
                    </div>
                    <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-purple-500 rounded-full transition-all duration-300" 
                        style={{ width: `${topic.progress}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Notes */}
          <div className="p-5 bg-bg-card border border-border-dark rounded-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-white flex items-center gap-2 font-display">
                <BookOpen size={18} className="text-sky-400" /> Recent Notes
              </h2>
              <button 
                onClick={() => setTab('notes')}
                className="text-xs text-sky-400 hover:text-sky-300 font-medium cursor-pointer"
              >
                All Notes
              </button>
            </div>

            <div className="space-y-2">
              {notes.slice(0, 3).map(note => (
                <div 
                  key={note.id}
                  onClick={() => setTab('notes')}
                  className="p-3 bg-white/[0.01] border border-border-dark hover:border-sky-500/20 rounded-xl cursor-pointer transition-all duration-150 flex items-center justify-between"
                >
                  <div className="overflow-hidden pr-2">
                    <span className="text-sm text-gray-200 font-medium block truncate">{note.title}</span>
                    <span className="text-[10px] font-mono text-gray-500 block mt-0.5">Folder: {note.folder}</span>
                  </div>
                  <span className="text-[9px] px-2 py-0.5 bg-sky-500/10 text-sky-400 rounded-full font-mono shrink-0">
                    {note.tags[0] ? `#${note.tags[0]}` : '#General'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Bookmarks */}
          <div className="p-5 bg-bg-card border border-border-dark rounded-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-white flex items-center gap-2 font-display">
                <Bookmark size={18} className="text-emerald-400" /> Saved Bookmarks
              </h2>
              <button 
                onClick={() => setTab('bookmarks')}
                className="text-xs text-emerald-400 hover:text-emerald-300 font-medium cursor-pointer"
              >
                All Links
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {bookmarks.slice(0, 4).map(bookmark => (
                <a 
                  key={bookmark.id}
                  href={bookmark.url}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2.5 bg-white/[0.01] hover:bg-white/[0.03] border border-border-dark hover:border-emerald-500/20 rounded-xl flex flex-col justify-between h-20 transition-all cursor-pointer group"
                >
                  <span className="text-xs text-gray-300 group-hover:text-emerald-300 transition-colors font-medium line-clamp-1 truncate">{bookmark.title}</span>
                  <span className="text-[9px] text-gray-500 font-mono truncate">{bookmark.category}</span>
                </a>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
