import { Search, Sparkles, AlertCircle, HelpCircle, Bell, User, Laptop } from 'lucide-react';
import Sidebar from './components/Sidebar';
import DashboardView from './components/DashboardView';
import ProjectManagerView from './components/ProjectManagerView';
import TaskManagerView from './components/TaskManagerView';
import TimelineCalendarView from './components/TimelineCalendarView';
import LearningTrackerView from './components/LearningTrackerView';
import NotesView from './components/NotesView';
import BookmarksView from './components/BookmarksView';
import ProjectPlannerView from './components/ProjectPlannerView';
import ComponentLibraryView from './components/ComponentLibraryView';
import FlowchartGeneratorView from './components/FlowchartGeneratorView';
import FocusStationView from './components/FocusStationView';

import { useStore } from './store';

export default function App() {
  const { activeTab, globalSearch, setSearch, setTab } = useStore();

  return (
    <div className="bg-bg-dark text-gray-200 font-sans min-h-screen flex overflow-hidden">
      
      {/* DevDesk Collapsible Sidebar Navigation */}
      <Sidebar />

      {/* Main Panel Area */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden min-w-0">
        
        {/* Dynamic Global Header bar */}
        <header className="h-16 border-b border-border-dark bg-bg-sidebar/50 backdrop-blur-sm flex items-center justify-between px-6 shrink-0 z-20">
          
          {/* Left panel: Tab Title Indicator */}
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono font-bold tracking-wider text-gray-500 bg-white/5 border border-white/[0.04] px-2.5 py-1 rounded-md uppercase">
              {activeTab === 'timeline' ? 'TIMELINE & CAL' : activeTab === 'components' ? 'CODE LIBRARY' : activeTab}
            </span>
          </div>

          {/* Center Panel: Global Search Engine */}
          <div className="flex-1 max-w-md mx-6">
            <div className="relative">
              <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input 
                type="text"
                placeholder="Global command search across tasks, notes, specs..."
                value={globalSearch}
                onChange={(e) => {
                  setSearch(e.target.value);
                  if (activeTab !== 'dashboard') {
                    setTab('dashboard'); // Redirect to dashboard to show grouped search results
                  }
                }}
                className="w-full bg-bg-input border border-border-dark focus:border-indigo-500 rounded-xl pl-9 pr-4 py-1.5 text-xs text-gray-300 placeholder-gray-500 outline-none transition-all duration-150"
              />
            </div>
          </div>

          {/* Right Panel: Workspace Controls */}
          <div className="flex items-center gap-4">
            <button className="p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-xl transition-colors cursor-pointer relative" title="Notifications">
              <Bell size={16} />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-indigo-500 rounded-full"></span>
            </button>
            
            <div className="hidden sm:flex items-center gap-2 border-l border-border-dark pl-4">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center font-display font-extrabold text-xs text-white">
                AK
              </div>
              <span className="text-xs font-semibold text-gray-300 font-display">Akeylah</span>
            </div>
          </div>

        </header>

        {/* Dynamic Client Canvas Area */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8 custom-scrollbar">
          
          {activeTab === 'dashboard' && <DashboardView />}
          {activeTab === 'projects' && <ProjectManagerView />}
          {activeTab === 'tasks' && <TaskManagerView />}
          {activeTab === 'timeline' && <TimelineCalendarView />}
          {activeTab === 'learning' && <LearningTrackerView />}
          {activeTab === 'notes' && <NotesView />}
          {activeTab === 'bookmarks' && <BookmarksView />}
          {activeTab === 'planner' && <ProjectPlannerView />}
          {activeTab === 'components' && <ComponentLibraryView />}
          {activeTab === 'flowchart' && <FlowchartGeneratorView />}
          {activeTab === 'focus' && <FocusStationView />}

        </div>

      </main>

    </div>
  );
}
