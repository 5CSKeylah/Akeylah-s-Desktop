import React, { useState, useMemo } from 'react';
import { 
  CalendarDays, GanttChartSquare, ChevronLeft, ChevronRight, 
  Clock, CheckSquare, FolderGit2, Sparkles, Plus, Filter, 
  GraduationCap, AlertCircle, PlusCircle, Trash2, Check, ArrowRight
} from 'lucide-react';
import { useStore } from '../store';
import { Task, Project, LearningTopic } from '../types';

export default function TimelineCalendarView() {
  const { 
    tasks, projects, learningTopics, addTask, addProject, addLearningTopic, 
    updateTask, updateProject, updateLearningTopic
  } = useStore();

  const [viewMode, setViewMode] = useState<'calendar' | 'timeline'>('calendar');
  
  // Filters State
  const [filterTasks, setFilterTasks] = useState(true);
  const [filterProjects, setFilterProjects] = useState(true);
  const [filterLearning, setFilterLearning] = useState(true);

  // Calendar Month State (starts at June 2026 based on local time context)
  const [currentYear, setCurrentYear] = useState(2026);
  const [currentMonth, setCurrentMonth] = useState(5); // 5 is June (0-indexed)

  // Scheduling Form Mode state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newType, setNewType] = useState<'task' | 'project' | 'learning'>('task');
  
  // Shared quick form fields
  const [formTitle, setFormTitle] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formPriority, setFormPriority] = useState<'Low' | 'Medium' | 'High'>('Medium');
  // Task specific
  const [formProjectId, setFormProjectId] = useState('');
  // Learning specific
  const [formCategory, setFormCategory] = useState<'Language' | 'Framework' | 'Certification' | 'Course' | 'Other'>('Framework');
  const [formLevel, setFormLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced' | 'Master'>('Intermediate');

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(prev => prev - 1);
    } else {
      setCurrentMonth(prev => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(prev => prev + 1);
    } else {
      setCurrentMonth(prev => prev + 1);
    }
  };

  // Get days in a month
  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  // Get starting day of month (0 = Sunday, 1 = Monday...)
  const getStartDayOfMonth = (year: number, month: number) => {
    return new Date(year, month, 1).getDay();
  };

  const daysInMonth = getDaysInMonth(currentYear, currentMonth);
  const startDay = getStartDayOfMonth(currentYear, currentMonth);

  // Generate Calendar cells
  const calendarCells = useMemo(() => {
    const cells = [];
    
    // Fill leading empty cells (from previous month)
    const prevMonthDays = currentMonth === 0 ? getDaysInMonth(currentYear - 1, 11) : getDaysInMonth(currentYear, currentMonth - 1);
    for (let i = startDay - 1; i >= 0; i--) {
      cells.push({
        dayNum: prevMonthDays - i,
        isCurrentMonth: false,
        dateStr: ""
      });
    }

    // Fill actual month days
    for (let day = 1; day <= daysInMonth; day++) {
      const formattedMonth = String(currentMonth + 1).padStart(2, '0');
      const formattedDay = String(day).padStart(2, '0');
      const dateStr = `${currentYear}-${formattedMonth}-${formattedDay}`;

      cells.push({
        dayNum: day,
        isCurrentMonth: true,
        dateStr
      });
    }
    return cells;
  }, [currentYear, currentMonth, daysInMonth, startDay]);

  // Selected Day state for showing detailed agenda list
  const [selectedDate, setSelectedDate] = useState<string>(
    `2026-06-28` // Default to current meta date: June 28, 2026
  );

  // Unified synchronized event builder
  const getEventsForDate = (dateStr: string) => {
    const dayEvents: Array<{
      id: string;
      type: 'task' | 'project' | 'learning';
      title: string;
      desc: string;
      priority: 'Low' | 'Medium' | 'High';
      statusLabel: string;
      rawObj: any;
    }> = [];

    // Filtered addition
    if (filterTasks) {
      tasks.forEach(t => {
        if (t.dueDate === dateStr) {
          dayEvents.push({
            id: t.id,
            type: 'task',
            title: t.title,
            desc: t.description || '',
            priority: t.priority,
            statusLabel: t.status,
            rawObj: t
          });
        }
      });
    }

    if (filterProjects) {
      projects.forEach(p => {
        if (p.deadline === dateStr) {
          dayEvents.push({
            id: p.id,
            type: 'project',
            title: `Deadline: ${p.name}`,
            desc: p.description || '',
            priority: p.priority,
            statusLabel: p.status,
            rawObj: p
          });
        }
      });
    }

    if (filterLearning) {
      learningTopics.forEach(l => {
        if (l.targetDate === dateStr) {
          dayEvents.push({
            id: l.id,
            type: 'learning',
            title: `Study Target: ${l.name}`,
            desc: l.notes || '',
            priority: 'Medium',
            statusLabel: `${l.progress}% Complete`,
            rawObj: l
          });
        }
      });
    }

    return dayEvents;
  };

  // Quick Schedule Form Submission Handlers
  const handleQuickScheduleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) return;

    if (newType === 'task') {
      addTask({
        projectId: formProjectId || '',
        title: formTitle.trim(),
        description: formDesc.trim(),
        dueDate: selectedDate,
        priority: formPriority,
        status: 'To Do'
      });
    } else if (newType === 'project') {
      addProject({
        name: formTitle.trim(),
        description: formDesc.trim(),
        status: 'Planning',
        deadline: selectedDate,
        priority: formPriority,
        progress: 0
      });
    } else if (newType === 'learning') {
      addLearningTopic({
        name: formTitle.trim(),
        category: formCategory,
        progress: 0,
        level: formLevel,
        notes: formDesc.trim(),
        targetDate: selectedDate,
        lastStudied: new Date().toISOString().split('T')[0]
      });
    }

    // Reset Form
    setFormTitle('');
    setFormDesc('');
    setFormPriority('Medium');
    setFormProjectId('');
    setShowAddForm(false);
  };

  // Delete/Complete Handlers in Quick Panel
  const handleToggleEventStatus = (event: any) => {
    if (event.type === 'task') {
      const nextStatus = event.rawObj.status === 'Done' ? 'To Do' : 'Done';
      const updates: Partial<Task> = { status: nextStatus };
      if (nextStatus === 'Done') {
        updates.completedDate = selectedDate;
      }
      updateTask(event.id, updates);
    } else if (event.type === 'project') {
      const nextStatus = event.rawObj.status === 'Completed' ? 'In Progress' : 'Completed';
      const progress = nextStatus === 'Completed' ? 100 : 50;
      updateProject(event.id, { status: nextStatus, progress });
    } else if (event.type === 'learning') {
      const nextProgress = event.rawObj.progress >= 100 ? 0 : 100;
      updateLearningTopic(event.id, { progress: nextProgress });
    }
  };

  // Real Proportional Gantt Math Variables
  // We represent months June 2026 to October 2026 as our grid scope (153 Days total)
  const timelineStart = useMemo(() => new Date('2026-06-01').getTime(), []);
  const timelineEnd = useMemo(() => new Date('2026-10-31').getTime(), []);
  const totalDaysSpan = useMemo(() => (timelineEnd - timelineStart) / (1000 * 60 * 60 * 24), [timelineStart, timelineEnd]);

  const calculateGanttPosition = (createdAtStr: string, deadlineStr: string) => {
    const startMillis = new Date(createdAtStr || '2026-06-01').getTime();
    const endMillis = new Date(deadlineStr || '2026-09-30').getTime();

    const startDiffDays = (startMillis - timelineStart) / (1000 * 60 * 60 * 24);
    const durationDays = (endMillis - startMillis) / (1000 * 60 * 60 * 24);

    let leftPercent = (startDiffDays / totalDaysSpan) * 100;
    let widthPercent = (durationDays / totalDaysSpan) * 100;

    // Safety guards
    if (leftPercent < 0) leftPercent = 0;
    if (leftPercent > 95) leftPercent = 95;
    if (widthPercent <= 2) widthPercent = 6; // visual minimum
    if (leftPercent + widthPercent > 100) widthPercent = 100 - leftPercent;

    return { left: `${leftPercent}%`, width: `${widthPercent}%` };
  };

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* View Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border-dark pb-4">
        <div>
          <h1 className="font-display font-bold text-2xl text-white flex items-center gap-2">
            <CalendarDays className="text-indigo-400 animate-pulse" size={24} /> Unified Schedule Sync
          </h1>
          <p className="text-gray-400 text-sm mt-1">Synchronized schedule boards pulling together active Tasks, Projects, and Learning Milestones.</p>
        </div>

        {/* View Toggle */}
        <div className="bg-bg-sidebar border border-border-dark rounded-xl p-1 flex gap-1 self-start shrink-0">
          <button 
            onClick={() => setViewMode('calendar')}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
              viewMode === 'calendar' ? 'bg-indigo-600 text-white shadow-sm' : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <CalendarDays size={14} /> Synced Calendar
          </button>
          <button 
            onClick={() => setViewMode('timeline')}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
              viewMode === 'timeline' ? 'bg-indigo-600 text-white shadow-sm' : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <GanttChartSquare size={14} /> Gantt Timeline
          </button>
        </div>
      </div>

      {/* Synchronized Sync Filtering bar */}
      <div className="bg-bg-card border border-border-dark rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 text-xs font-semibold font-mono text-gray-400">
          <Filter size={14} className="text-indigo-400" /> SYNCHRONIZATION CHANNELS:
        </div>
        
        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2 cursor-pointer text-xs select-none">
            <input 
              type="checkbox" 
              checked={filterTasks}
              onChange={(e) => setFilterTasks(e.target.checked)}
              className="w-4 h-4 rounded border-border-dark text-indigo-600 focus:ring-0 bg-bg-input cursor-pointer"
            />
            <span className="flex items-center gap-1.5 text-indigo-300 font-semibold font-display">
              <span className="w-2 h-2 rounded-full bg-indigo-500"></span> Tasks
            </span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer text-xs select-none">
            <input 
              type="checkbox" 
              checked={filterProjects}
              onChange={(e) => setFilterProjects(e.target.checked)}
              className="w-4 h-4 rounded border-border-dark text-amber-500 focus:ring-0 bg-bg-input cursor-pointer"
            />
            <span className="flex items-center gap-1.5 text-amber-300 font-semibold font-display">
              <span className="w-2 h-2 rounded-full bg-amber-500"></span> Project Deadlines
            </span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer text-xs select-none">
            <input 
              type="checkbox" 
              checked={filterLearning}
              onChange={(e) => setFilterLearning(e.target.checked)}
              className="w-4 h-4 rounded border-border-dark text-emerald-500 focus:ring-0 bg-bg-input cursor-pointer"
            />
            <span className="flex items-center gap-1.5 text-emerald-300 font-semibold font-display">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Learning Goals
            </span>
          </label>
        </div>

        <div className="hidden md:block text-[11px] font-mono text-emerald-400 bg-emerald-500/5 px-2.5 py-1 rounded border border-emerald-500/10">
          ✓ Sync Engine Online
        </div>
      </div>

      {viewMode === 'calendar' ? (
        /* Synced Monthly Calendar Mode */
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          
          {/* Calendar Grid Card */}
          <div className="lg:col-span-3 p-5 bg-bg-card border border-border-dark rounded-2xl space-y-4">
            
            {/* Calendar Controls */}
            <div className="flex items-center justify-between border-b border-border-dark pb-3">
              <h2 className="text-base font-bold text-white flex items-center gap-2 font-display">
                {monthNames[currentMonth]} {currentYear}
              </h2>
              <div className="flex items-center gap-1.5">
                <button 
                  onClick={handlePrevMonth}
                  className="p-1.5 hover:bg-white/5 rounded-lg text-gray-400 hover:text-white transition-colors cursor-pointer"
                  title="Previous Month"
                >
                  <ChevronLeft size={18} />
                </button>
                <button 
                  onClick={() => {
                    setCurrentYear(2026);
                    setCurrentMonth(5); // June
                    setSelectedDate("2026-06-28");
                  }}
                  className="px-2.5 py-1 text-xs bg-white/5 border border-white/10 hover:bg-white/10 text-gray-300 rounded font-mono cursor-pointer"
                >
                  TODAY
                </button>
                <button 
                  onClick={handleNextMonth}
                  className="p-1.5 hover:bg-white/5 rounded-lg text-gray-400 hover:text-white transition-colors cursor-pointer"
                  title="Next Month"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>

            {/* Calendar Grid */}
            <div className="space-y-1">
              {/* Day of week headers */}
              <div className="grid grid-cols-7 text-center text-xs font-mono font-bold text-gray-500 py-2">
                <span>SUN</span>
                <span>MON</span>
                <span>TUE</span>
                <span>WED</span>
                <span>THU</span>
                <span>FRI</span>
                <span>SAT</span>
              </div>

              {/* Day Cells */}
              <div className="grid grid-cols-7 gap-1 bg-white/[0.01] border border-border-dark/50 p-1 rounded-xl">
                {calendarCells.map((cell, idx) => {
                  const dayEvents = cell.dateStr ? getEventsForDate(cell.dateStr) : [];
                  const isSelected = selectedDate === cell.dateStr;
                  const isToday = cell.dateStr === "2026-06-28"; // Static workspace clock reference

                  return (
                    <div
                      key={idx}
                      onClick={() => cell.isCurrentMonth && cell.dateStr && setSelectedDate(cell.dateStr)}
                      className={`h-28 p-2 rounded-lg flex flex-col justify-between transition-all relative ${
                        cell.isCurrentMonth 
                          ? 'bg-bg-sidebar/40 hover:bg-white/[0.03] cursor-pointer' 
                          : 'bg-transparent text-gray-700 opacity-10 pointer-events-none'
                      } ${
                        isSelected ? 'ring-2 ring-indigo-500/50 bg-indigo-600/[0.05]' : 'border border-border-dark'
                      } ${
                        isToday ? 'border-amber-500 bg-amber-500/[0.01]' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className={`text-xs font-mono font-bold ${
                          isToday ? 'text-amber-400 bg-amber-500/15 px-1.5 py-0.5 rounded' :
                          isSelected ? 'text-indigo-400' : 'text-gray-400'
                        }`}>
                          {cell.dayNum}
                        </span>
                        {dayEvents.length > 0 && (
                          <span className="text-[9px] font-mono font-bold text-gray-500 px-1 bg-white/5 rounded">
                            {dayEvents.length}
                          </span>
                        )}
                      </div>

                      {/* Stacked Preview of Sync Items */}
                      <div className="space-y-1 overflow-hidden max-h-[70px] mt-1">
                        {dayEvents.slice(0, 3).map((ev) => (
                          <div 
                            key={ev.id} 
                            className={`text-[9px] px-1.5 py-0.5 rounded font-mono truncate border ${
                              ev.type === 'task' 
                                ? ev.statusLabel === 'Done' 
                                  ? 'bg-emerald-500/5 text-emerald-400/75 border-emerald-500/10 line-through' 
                                  : 'bg-indigo-500/10 text-indigo-300 border-indigo-500/10' 
                                : ev.type === 'project' 
                                ? 'bg-amber-500/10 text-amber-300 border-amber-500/10' 
                                : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/10'
                            }`}
                            title={`${ev.type.toUpperCase()}: ${ev.title}`}
                          >
                            {ev.title}
                          </div>
                        ))}
                        {dayEvents.length > 3 && (
                          <div className="text-[8px] font-mono text-gray-500 text-right font-bold pr-1">
                            +{dayEvents.length - 3} more
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>

          {/* Interactive Sidebar: Agenda + Quick Scheduler */}
          <div className="space-y-4">
            
            {/* Sync Agenda Panel */}
            <div className="p-5 bg-bg-card border border-border-dark rounded-2xl flex flex-col justify-between h-[450px]">
              <div className="space-y-4 h-full flex flex-col">
                <div className="border-b border-border-dark pb-3 flex items-center justify-between">
                  <div>
                    <span className="text-[9px] font-mono text-indigo-400 font-bold uppercase tracking-wider">SYNCED WORKSPACE AGENDA</span>
                    <h3 className="text-base font-bold text-white mt-1 font-display">
                      {selectedDate ? selectedDate : "Select a Day"}
                    </h3>
                  </div>
                  <button
                    onClick={() => {
                      setFormTitle('');
                      setFormDesc('');
                      setShowAddForm(prev => !prev);
                    }}
                    className="p-1.5 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 border border-indigo-500/20 rounded-xl transition-all cursor-pointer"
                    title="Quick schedule on this date"
                  >
                    <Plus size={16} />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 custom-scrollbar">
                  {showAddForm ? (
                    /* Embedded Schedule Form */
                    <form onSubmit={handleQuickScheduleSubmit} className="space-y-3 p-3 bg-bg-sidebar/50 border border-border-dark rounded-xl animate-fade-in text-xs">
                      <div className="flex items-center justify-between border-b border-border-dark pb-1.5">
                        <span className="font-bold text-gray-200">New Sync Event</span>
                        <select 
                          value={newType}
                          onChange={(e) => setNewType(e.target.value as any)}
                          className="bg-bg-input border border-border-dark rounded px-2 py-0.5 font-mono text-[10px] text-indigo-400"
                        >
                          <option value="task">Task</option>
                          <option value="project">Project</option>
                          <option value="learning">Learning</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-mono text-gray-500">TITLE / OBJECTIVE</label>
                        <input 
                          type="text"
                          required
                          placeholder={newType === 'task' ? 'Fix checkout bugs' : newType === 'project' ? 'Alpha Release' : 'Review Rust Enums'}
                          value={formTitle}
                          onChange={(e) => setFormTitle(e.target.value)}
                          className="w-full bg-bg-input border border-border-dark rounded-lg px-2 py-1 text-xs outline-none focus:border-indigo-500"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-mono text-gray-500">DESCRIPTION</label>
                        <textarea 
                          rows={2}
                          placeholder="Details..."
                          value={formDesc}
                          onChange={(e) => setFormDesc(e.target.value)}
                          className="w-full bg-bg-input border border-border-dark rounded-lg px-2 py-1 text-xs outline-none focus:border-indigo-500 resize-none"
                        />
                      </div>

                      {newType === 'task' && (
                        <div className="grid grid-cols-2 gap-2">
                          <div className="space-y-1">
                            <label className="text-[10px] font-mono text-gray-500">PRIORITY</label>
                            <select 
                              value={formPriority}
                              onChange={(e) => setFormPriority(e.target.value as any)}
                              className="w-full bg-bg-input border border-border-dark rounded-lg px-2 py-1 text-xs"
                            >
                              <option value="Low">Low</option>
                              <option value="Medium">Medium</option>
                              <option value="High">High</option>
                            </select>
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] font-mono text-gray-500">PROJECT</label>
                            <select 
                              value={formProjectId}
                              onChange={(e) => setFormProjectId(e.target.value)}
                              className="w-full bg-bg-input border border-border-dark rounded-lg px-2 py-1 text-xs truncate"
                            >
                              <option value="">General (None)</option>
                              {projects.map(p => (
                                <option key={p.id} value={p.id}>{p.name}</option>
                              ))}
                            </select>
                          </div>
                        </div>
                      )}

                      {newType === 'learning' && (
                        <div className="grid grid-cols-2 gap-2">
                          <div className="space-y-1">
                            <label className="text-[10px] font-mono text-gray-500">CATEGORY</label>
                            <select 
                              value={formCategory}
                              onChange={(e) => setFormCategory(e.target.value as any)}
                              className="w-full bg-bg-input border border-border-dark rounded-lg px-2 py-1 text-xs"
                            >
                              <option value="Language">Language</option>
                              <option value="Framework">Framework</option>
                              <option value="Certification">Certification</option>
                              <option value="Course">Course</option>
                              <option value="Other">Other</option>
                            </select>
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] font-mono text-gray-500">LEVEL</label>
                            <select 
                              value={formLevel}
                              onChange={(e) => setFormLevel(e.target.value as any)}
                              className="w-full bg-bg-input border border-border-dark rounded-lg px-2 py-1 text-xs"
                            >
                              <option value="Beginner">Beginner</option>
                              <option value="Intermediate">Intermediate</option>
                              <option value="Advanced">Advanced</option>
                              <option value="Master">Master</option>
                            </select>
                          </div>
                        </div>
                      )}

                      <div className="flex gap-2 pt-1">
                        <button 
                          type="button"
                          onClick={() => setShowAddForm(false)}
                          className="flex-1 py-1 bg-white/5 rounded-lg text-gray-400 font-semibold"
                        >
                          Cancel
                        </button>
                        <button 
                          type="submit"
                          className="flex-1 py-1 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-lg"
                        >
                          Schedule
                        </button>
                      </div>
                    </form>
                  ) : getEventsForDate(selectedDate).length === 0 ? (
                    <div className="p-8 text-center text-xs text-gray-500 border border-dashed border-border-dark rounded-2xl flex flex-col items-center justify-center gap-2 h-full">
                      <Clock size={20} className="text-gray-600" />
                      <span>No workspace schedules or targets set for this date.</span>
                      <button
                        onClick={() => setShowAddForm(true)}
                        className="text-xs text-indigo-400 hover:text-indigo-300 font-bold mt-2 cursor-pointer flex items-center gap-1"
                      >
                        <PlusCircle size={12} /> Schedule New Item
                      </button>
                    </div>
                  ) : (
                    getEventsForDate(selectedDate).map(ev => (
                      <div 
                        key={ev.id} 
                        className={`p-3 bg-bg-sidebar/40 border border-border-dark rounded-xl space-y-2 group transition-all relative ${
                          ev.type === 'task' && ev.statusLabel === 'Done' ? 'opacity-60' : ''
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3 text-xs">
                          <div className="space-y-1">
                            <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded-full ${
                              ev.type === 'task' ? 'bg-indigo-500/10 text-indigo-400' :
                              ev.type === 'project' ? 'bg-amber-500/10 text-amber-400' :
                              'bg-emerald-500/10 text-emerald-400'
                            }`}>
                              {ev.type.toUpperCase()}
                            </span>
                            <h4 className={`font-semibold mt-1.5 ${
                              ev.type === 'task' && ev.statusLabel === 'Done' ? 'line-through text-gray-500' : 'text-gray-100'
                            }`}>
                              {ev.title}
                            </h4>
                          </div>

                          {/* Instant Complete Checkmark Action */}
                          <button
                            onClick={() => handleToggleEventStatus(ev)}
                            className={`p-1 rounded-md border transition-all cursor-pointer ${
                              ev.type === 'task' && ev.statusLabel === 'Done' 
                                ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' 
                                : 'bg-white/5 text-gray-500 border-white/10 hover:border-indigo-500/50 hover:text-indigo-400'
                            }`}
                            title={ev.type === 'task' ? 'Toggle complete status' : 'Toggle complete status'}
                          >
                            <Check size={12} />
                          </button>
                        </div>

                        {ev.desc && (
                          <p className="text-[11px] text-gray-400 leading-relaxed font-sans">{ev.desc}</p>
                        )}

                        <div className="flex items-center justify-between text-[9px] font-mono pt-1 text-gray-500">
                          <span>Status: <strong className="text-gray-300">{ev.statusLabel}</strong></span>
                          <span>Priority: <strong className={ev.priority === 'High' ? 'text-rose-400' : 'text-gray-400'}>{ev.priority}</strong></span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-border-dark text-[10px] font-mono text-gray-500 flex items-center justify-between shrink-0">
                <span>● Direct calendar editing</span>
                <span>Pre-filled date targets</span>
              </div>
            </div>

            {/* Micro-insights card */}
            <div className="p-4 bg-indigo-500/[0.01] border border-indigo-500/10 rounded-2xl flex gap-3">
              <Sparkles className="text-indigo-400 shrink-0 mt-0.5 animate-pulse" size={16} />
              <p className="text-[11px] text-gray-400 leading-relaxed font-sans">
                <strong>Schedule Insight:</strong> Syncing your study curriculum alongside task backlogs prevents cognitive exhaustion by reserving dedicated focus slots.
              </p>
            </div>
          </div>

        </div>
      ) : (
        /* Gantt Proportional Project Roadmap Mode */
        <div className="p-6 bg-bg-card border border-border-dark rounded-2xl space-y-6">
          <div className="border-b border-border-dark pb-3">
            <h2 className="text-base font-bold text-white flex items-center gap-2 font-display">
              <GanttChartSquare className="text-indigo-400" size={18} /> Proportional Project Gantt Roadmap
            </h2>
            <p className="text-xs text-gray-400 mt-1">Visualize project deadlines, progress margins, and active dependencies calculated strictly against calendar intervals (June 2026 - October 2026).</p>
          </div>

          <div className="space-y-6">
            {projects.length === 0 ? (
              <div className="p-10 text-center text-gray-500 text-xs border border-dashed border-border-dark rounded-xl">
                Create a project to plot dynamic roadmap paths.
              </div>
            ) : (
              projects.map((project) => {
                const { left, width } = calculateGanttPosition(project.createdAt || '2026-06-01', project.deadline);
                
                return (
                  <div key={project.id} className="space-y-2 animate-fade-in">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="font-bold text-gray-200 flex items-center gap-2">
                        <FolderGit2 size={13} className="text-indigo-400" /> {project.name}
                      </span>
                      <div className="flex items-center gap-3 text-gray-500">
                        <span>Started: {project.createdAt || '2026-06-01'}</span>
                        <ArrowRight size={10} />
                        <span className="text-indigo-400 font-semibold">Deadline: {project.deadline}</span>
                      </div>
                    </div>

                    {/* Timeline slider bar container */}
                    <div className="h-12 bg-bg-sidebar/40 border border-border-dark rounded-xl relative overflow-hidden flex items-center">
                      {/* Grid dividers */}
                      <div className="absolute inset-0 grid grid-cols-5 divide-x divide-white/[0.02] pointer-events-none text-[8px] font-mono text-gray-700 p-2">
                        <span>JUNE 2026</span>
                        <span>JULY</span>
                        <span>AUG</span>
                        <span>SEPT</span>
                        <span>OCT</span>
                      </div>

                      {/* Mathematical horizontal project bar */}
                      <div 
                        className="h-8 bg-indigo-600/15 hover:bg-indigo-600/25 border border-indigo-500/30 hover:border-indigo-500/50 rounded-lg absolute flex items-center justify-between px-3 text-indigo-300 shadow-lg group transition-all"
                        style={{ left, width }}
                      >
                        <span className="text-[10px] font-semibold truncate pr-2 font-mono">
                          {project.name}
                        </span>
                        
                        <div className="flex items-center gap-2 font-mono text-[9px] shrink-0 text-indigo-400 bg-bg-dark/60 px-2 py-0.5 rounded-full border border-white/5">
                          <span className="font-bold text-indigo-300">{project.progress}%</span>
                          <span className="bg-indigo-500/20 px-1 rounded text-[8px] font-semibold">
                            {project.priority.toUpperCase()}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="p-4 bg-indigo-500/[0.02] border border-indigo-500/10 rounded-xl flex gap-3 items-start text-xs text-gray-400">
            <Sparkles size={16} className="text-indigo-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-gray-200">Gantt Sync Tip:</span> Your Gantt timeline calculations are mathematically mapped to the dates you select for each project. Changing project deadlines will instantly recalibrate progress widths.
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
