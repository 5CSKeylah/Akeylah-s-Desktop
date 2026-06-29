import { 
  LayoutDashboard, FolderGit2, CheckSquare, CalendarDays, 
  GraduationCap, BookOpen, Bookmark as BookmarkIcon, 
  Lightbulb, Code2, Workflow, ChevronLeft, ChevronRight, Laptop, Headphones
} from 'lucide-react';
import { useStore } from '../store';

export default function Sidebar() {
  const { 
    activeTab, setTab, sidebarCollapsed, toggleSidebar,
    projects, tasks, notes, bookmarks, snippets, learningTopics
  } = useStore();

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, count: null },
    { id: 'projects', label: 'Projects', icon: FolderGit2, count: projects.length },
    { id: 'tasks', label: 'Task Board', icon: CheckSquare, count: tasks.filter(t => t.status !== 'Done').length },
    { id: 'timeline', label: 'Timeline & Cal', icon: CalendarDays, count: null },
    { id: 'focus', label: 'Focus Station', icon: Headphones, count: null },
    { id: 'learning', label: 'Learning Tracker', icon: GraduationCap, count: learningTopics.length },
    { id: 'notes', label: 'My Notes', icon: BookOpen, count: notes.length },
    { id: 'bookmarks', label: 'Bookmarks', icon: BookmarkIcon, count: bookmarks.length },
    { id: 'planner', label: 'Project Plans', icon: Lightbulb, count: null },
    { id: 'components', label: 'Code Library', icon: Code2, count: snippets.length },
    { id: 'flowchart', label: 'AI Flowchart', icon: Workflow, count: null },
  ];

  return (
    <aside 
      className={`bg-bg-sidebar border-r border-border-dark flex flex-col h-screen shrink-0 transition-all duration-300 ${
        sidebarCollapsed ? 'w-16' : 'w-64'
      } z-30`}
    >
      {/* Brand & Toggle */}
      <div className="p-4 border-b border-border-dark flex items-center justify-between">
        {!sidebarCollapsed && (
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-indigo-600/20 text-indigo-400 rounded-lg border border-indigo-500/30">
              <Laptop size={18} />
            </div>
            <span className="font-display font-bold text-lg tracking-tight bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
              Akeylah's DevDesk
            </span>
          </div>
        )}
        {sidebarCollapsed && (
          <div className="mx-auto text-indigo-400 p-1.5 bg-indigo-600/10 rounded-lg">
            <Laptop size={20} />
          </div>
        )}
        <button 
          onClick={toggleSidebar}
          className="text-gray-400 hover:text-white p-1 rounded hover:bg-white/5 transition-colors duration-150 cursor-pointer hidden md:block"
          title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {sidebarCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      {/* User Status Profile */}
      {!sidebarCollapsed && (
        <div className="p-4 mx-3 my-4 bg-white/[0.02] border border-white/[0.04] rounded-xl flex items-center gap-3">
          <div className="relative w-9 h-9 rounded-full bg-gradient-to-tr from-indigo-500 via-purple-500 to-amber-500 flex items-center justify-center font-display font-bold text-sm text-white shadow-md">
            AK
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-bg-sidebar rounded-full"></span>
          </div>
          <div className="overflow-hidden">
            <h4 className="text-sm font-medium text-gray-200 truncate">Akeylah</h4>
            <span className="text-xs text-gray-500 block truncate">Developer Hub</span>
          </div>
        </div>
      )}

      {/* Nav Menu Items */}
      <nav className="flex-1 px-2 py-3 space-y-1 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 group relative cursor-pointer ${
                isActive 
                  ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/20' 
                  : 'text-gray-400 hover:text-gray-200 hover:bg-white/[0.03] border border-transparent'
              }`}
              title={sidebarCollapsed ? item.label : undefined}
            >
              <Icon size={18} className={isActive ? 'text-indigo-400' : 'text-gray-400 group-hover:text-gray-300'} />
              
              {!sidebarCollapsed && (
                <span className="truncate flex-1 text-left">{item.label}</span>
              )}

              {!sidebarCollapsed && item.count !== null && item.count > 0 && (
                <span className="text-[11px] font-mono font-medium px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-gray-400">
                  {item.count}
                </span>
              )}

              {sidebarCollapsed && (
                <div className="absolute left-14 bg-bg-sidebar text-gray-200 border border-border-dark text-xs px-2 py-1 rounded shadow-lg opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-opacity duration-200 whitespace-nowrap z-40">
                  {item.label}
                </div>
              )}
            </button>
          );
        })}
      </nav>

      {/* Applet Version Footer */}
      {!sidebarCollapsed && (
        <div className="p-4 border-t border-border-dark flex items-center justify-between text-[11px] font-mono text-gray-500">
          <span>DevDesk v1.2</span>
          <span className="text-emerald-500/80 font-bold">● SINGLE USER</span>
        </div>
      )}
    </aside>
  );
}
