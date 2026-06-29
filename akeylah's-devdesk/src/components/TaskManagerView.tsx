import React, { useState } from 'react';
import { 
  CheckSquare, Plus, Trash2, Calendar, Filter, 
  LayoutGrid, List, ChevronRight, ChevronLeft, Check, AlertCircle, Edit3, X
} from 'lucide-react';
import { useStore } from '../store';
import { Task } from '../types';

export default function TaskManagerView() {
  const { 
    tasks, projects, addTask, updateTask, deleteTask 
  } = useStore();

  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('kanban');
  const [projectFilter, setProjectFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [searchFilter, setSearchFilter] = useState<string>('');

  // Form State
  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [projectId, setProjectId] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState<'Low' | 'Medium' | 'High'>('Medium');
  const [status, setStatus] = useState<'To Do' | 'In Progress' | 'Done'>('To Do');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    addTask({
      projectId,
      title: title.trim(),
      description: description.trim(),
      dueDate: dueDate || new Date().toISOString().split('T')[0],
      priority,
      status
    });

    // Reset Form
    setTitle('');
    setDescription('');
    setProjectId('');
    setDueDate('');
    setPriority('Medium');
    setStatus('To Do');
    setShowAddForm(false);
  };

  // Filter Tasks
  const filteredTasks = tasks.filter((task) => {
    const matchesProject = projectFilter === 'all' || task.projectId === projectFilter;
    const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter;
    const matchesSearch = task.title.toLowerCase().includes(searchFilter.toLowerCase()) || 
                          task.description.toLowerCase().includes(searchFilter.toLowerCase());
    return matchesProject && matchesPriority && matchesSearch;
  });

  const getProjectName = (id: string) => {
    const proj = projects.find(p => p.id === id);
    return proj ? proj.name : 'General Task';
  };

  const getPriorityStyle = (prio: string) => {
    switch (prio) {
      case 'High': return 'bg-rose-500/10 text-rose-400 border border-rose-500/20';
      case 'Medium': return 'bg-amber-500/10 text-amber-400 border border-amber-500/20';
      default: return 'bg-gray-500/10 text-gray-400 border border-gray-500/10';
    }
  };

  const shiftStatus = (task: Task, direction: 'forward' | 'backward') => {
    const statuses: ('To Do' | 'In Progress' | 'Done')[] = ['To Do', 'In Progress', 'Done'];
    const currentIndex = statuses.indexOf(task.status);
    let nextIndex = currentIndex;

    if (direction === 'forward' && currentIndex < 2) nextIndex++;
    if (direction === 'backward' && currentIndex > 0) nextIndex--;

    const nextStatus = statuses[nextIndex];
    const completedDate = nextStatus === 'Done' ? new Date().toISOString().split('T')[0] : undefined;
    updateTask(task.id, { status: nextStatus, completedDate });
  };

  const columns: { id: 'To Do' | 'In Progress' | 'Done'; title: string; color: string }[] = [
    { id: 'To Do', title: 'To Do', color: 'border-t-2 border-t-gray-500' },
    { id: 'In Progress', title: 'In Progress', color: 'border-t-2 border-t-indigo-500' },
    { id: 'Done', title: 'Done', color: 'border-t-2 border-t-emerald-500' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* View Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border-dark pb-4">
        <div>
          <h1 className="font-display font-bold text-2xl text-white flex items-center gap-2">
            <CheckSquare className="text-indigo-400" size={24} /> Task Board
          </h1>
          <p className="text-gray-400 text-sm mt-1">Organize and execute granular development steps.</p>
        </div>
        
        <div className="flex items-center gap-2">
          {/* View Toggle */}
          <div className="bg-bg-sidebar border border-border-dark rounded-xl p-1 flex gap-1">
            <button 
              onClick={() => setViewMode('kanban')}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                viewMode === 'kanban' ? 'bg-indigo-600 text-white shadow-sm' : 'text-gray-400 hover:text-gray-200'
              }`}
              title="Kanban Board View"
            >
              <LayoutGrid size={16} />
            </button>
            <button 
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                viewMode === 'list' ? 'bg-indigo-600 text-white shadow-sm' : 'text-gray-400 hover:text-gray-200'
              }`}
              title="Detailed List View"
            >
              <List size={16} />
            </button>
          </div>

          <button
            onClick={() => setShowAddForm(true)}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-semibold flex items-center gap-2 cursor-pointer"
          >
            <Plus size={16} /> Add Task
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="p-4 bg-bg-card border border-border-dark rounded-2xl flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          
          {/* Search bar */}
          <div className="relative flex-1 md:flex-initial">
            <Filter size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
            <input 
              type="text" 
              placeholder="Filter tasks by name..."
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              className="bg-bg-input border border-border-dark focus:border-indigo-500 rounded-xl pl-9 pr-4 py-2 text-xs text-gray-200 outline-none w-full md:w-52"
            />
          </div>

          {/* Project select */}
          <select
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value)}
            className="bg-bg-input border border-border-dark focus:border-indigo-500 rounded-xl px-3 py-2 text-xs text-gray-300 outline-none cursor-pointer"
          >
            <option value="all">All Projects</option>
            <option value="">General Tasks Only</option>
            {projects.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>

          {/* Priority select */}
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="bg-bg-input border border-border-dark focus:border-indigo-500 rounded-xl px-3 py-2 text-xs text-gray-300 outline-none cursor-pointer"
          >
            <option value="all">All Priorities</option>
            <option value="High">High Priority</option>
            <option value="Medium">Medium Priority</option>
            <option value="Low">Low Priority</option>
          </select>
        </div>

        <div className="text-xs font-mono text-gray-500 font-semibold uppercase">
          Filtered: {filteredTasks.length} / {tasks.length}
        </div>
      </div>

      {/* Task Creator Overlay / Panel */}
      {showAddForm && (
        <div className="p-5 bg-bg-card border border-indigo-500/30 rounded-2xl space-y-4 animate-fade-in relative">
          <button 
            onClick={() => setShowAddForm(false)}
            className="absolute top-4 right-4 text-gray-500 hover:text-gray-300"
          >
            <X size={18} />
          </button>
          <h3 className="text-base font-semibold text-white">Create New Developer Task</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-gray-400">TASK TITLE</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Implement Oauth redirect controllers"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-bg-input border border-border-dark focus:border-indigo-500 rounded-xl px-3.5 py-2 text-sm text-gray-200 outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-gray-400">ASSIGN TO PROJECT</label>
                <select 
                  value={projectId}
                  onChange={(e) => setProjectId(e.target.value)}
                  className="w-full bg-bg-input border border-border-dark focus:border-indigo-500 rounded-xl px-3 py-2 text-sm text-gray-200 outline-none"
                >
                  <option value="">General (No project)</option>
                  {projects.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-mono text-gray-400">DESCRIPTION</label>
              <textarea 
                placeholder="Details, specifications, endpoints or notes related to this step..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
                className="w-full bg-bg-input border border-border-dark focus:border-indigo-500 rounded-xl px-3.5 py-2 text-sm text-gray-200 outline-none resize-none"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-gray-400">DUE DATE</label>
                <input 
                  type="date" 
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full bg-bg-input border border-border-dark focus:border-indigo-500 rounded-xl px-3.5 py-2 text-sm text-gray-200 outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-gray-400">PRIORITY</label>
                <select 
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as any)}
                  className="w-full bg-bg-input border border-border-dark focus:border-indigo-500 rounded-xl px-3 py-2 text-sm text-gray-200 outline-none"
                >
                  <option value="Low">Low Priority</option>
                  <option value="Medium">Medium Priority</option>
                  <option value="High">High Priority</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-gray-400">INITIAL COLUMN</label>
                <select 
                  value={status}
                  onChange={(e) => setStatus(e.target.value as any)}
                  className="w-full bg-bg-input border border-border-dark focus:border-indigo-500 rounded-xl px-3 py-2 text-sm text-gray-200 outline-none"
                >
                  <option value="To Do">To Do</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Done">Completed (Done)</option>
                </select>
              </div>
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
                Create Task
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Kanban Board View */}
      {viewMode === 'kanban' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {columns.map((column) => {
            const columnTasks = filteredTasks.filter(t => t.status === column.id);
            return (
              <div 
                key={column.id} 
                className={`p-4 bg-bg-card border border-border-dark rounded-2xl flex flex-col h-[calc(100vh-280px)] min-h-[450px] ${column.color}`}
              >
                <div className="flex items-center justify-between pb-3 border-b border-border-dark mb-4">
                  <span className="font-display font-bold text-sm text-gray-200">{column.title}</span>
                  <span className="px-2 py-0.5 rounded-full bg-white/5 text-[11px] font-mono text-gray-400 font-semibold">
                    {columnTasks.length}
                  </span>
                </div>

                <div className="flex-1 overflow-y-auto space-y-3.5 pr-1 custom-scrollbar">
                  {columnTasks.length === 0 ? (
                    <div className="p-8 text-center text-xs text-gray-600 border border-dashed border-border-dark rounded-xl h-24 flex items-center justify-center">
                      No tasks in this column
                    </div>
                  ) : (
                    columnTasks.map((task) => (
                      <div 
                        key={task.id} 
                        className="p-4 bg-bg-sidebar/40 border border-border-dark hover:border-white/15 rounded-xl space-y-3 shadow-md group transition-all"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-sm font-medium text-gray-100 line-clamp-2 leading-relaxed group-hover:text-indigo-300 transition-colors">
                            {task.title}
                          </h4>
                        </div>

                        {task.description && (
                          <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed">
                            {task.description}
                          </p>
                        )}

                        <div className="flex items-center justify-between flex-wrap gap-2 text-[10px] pt-1">
                          {/* Left stats */}
                          <span className={`px-2 py-0.5 rounded font-mono ${getPriorityStyle(task.priority)}`}>
                            {task.priority}
                          </span>

                          {/* Project Tag */}
                          <span className="text-gray-500 font-mono truncate max-w-[120px]" title={getProjectName(task.projectId)}>
                            {getProjectName(task.projectId).split(' ')[0]}
                          </span>
                        </div>

                        {/* Date info & movement actions */}
                        <div className="flex items-center justify-between pt-2 border-t border-white/[0.03]">
                          <span className="text-[10px] font-mono text-gray-500 flex items-center gap-1">
                            <Calendar size={11} /> {task.dueDate}
                          </span>

                          <div className="flex items-center gap-1 shrink-0">
                            {/* Move left */}
                            <button
                              onClick={() => shiftStatus(task, 'backward')}
                              disabled={task.status === 'To Do'}
                              className="p-1 hover:bg-white/5 text-gray-500 hover:text-indigo-400 disabled:opacity-30 disabled:hover:bg-transparent rounded cursor-pointer"
                              title="Shift backward"
                            >
                              <ChevronLeft size={14} />
                            </button>

                            {/* Done check or toggle */}
                            <button
                              onClick={() => {
                                const nextStatus = task.status === 'Done' ? 'To Do' : 'Done';
                                const completedDate = nextStatus === 'Done' ? new Date().toISOString().split('T')[0] : undefined;
                                updateTask(task.id, { status: nextStatus, completedDate });
                              }}
                              className={`p-1 rounded ${
                                task.status === 'Done' ? 'text-emerald-400 bg-emerald-500/10' : 'text-gray-500 hover:text-emerald-400 hover:bg-white/5'
                              } cursor-pointer`}
                              title={task.status === 'Done' ? "Reopen task" : "Mark completed"}
                            >
                              <Check size={14} />
                            </button>

                            {/* Move right */}
                            <button
                              onClick={() => shiftStatus(task, 'forward')}
                              disabled={task.status === 'Done'}
                              className="p-1 hover:bg-white/5 text-gray-500 hover:text-indigo-400 disabled:opacity-30 disabled:hover:bg-transparent rounded cursor-pointer"
                              title="Shift forward"
                            >
                              <ChevronRight size={14} />
                            </button>

                            {/* Trash */}
                            <button
                              onClick={() => {
                                if (confirm("Delete this task?")) deleteTask(task.id);
                              }}
                              className="p-1 text-gray-500 hover:text-rose-500 hover:bg-white/5 rounded cursor-pointer ml-1"
                              title="Delete task"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>

                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* List View */}
      {viewMode === 'list' && (
        <div className="bg-bg-card border border-border-dark rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-bg-sidebar border-b border-border-dark text-[11px] font-mono tracking-wider text-gray-400 uppercase">
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Task Name</th>
                  <th className="py-3 px-4">Project</th>
                  <th className="py-3 px-4">Priority</th>
                  <th className="py-3 px-4">Due Date</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-dark text-sm">
                {filteredTasks.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-gray-500 text-xs">
                      No matching tasks found.
                    </td>
                  </tr>
                ) : (
                  filteredTasks.map((task) => (
                    <tr key={task.id} className="hover:bg-white/[0.01] transition-colors group">
                      <td className="py-3.5 px-4">
                        <button
                          onClick={() => {
                            const nextStatus = task.status === 'Done' ? 'To Do' : 'Done';
                            const completedDate = nextStatus === 'Done' ? new Date().toISOString().split('T')[0] : undefined;
                            updateTask(task.id, { status: nextStatus, completedDate });
                          }}
                          className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all cursor-pointer ${
                            task.status === 'Done' 
                              ? 'bg-emerald-500 border-emerald-500 text-bg-dark' 
                              : 'border-border-dark hover:border-indigo-500'
                          }`}
                        >
                          {task.status === 'Done' && <Check size={12} strokeWidth={3} />}
                        </button>
                      </td>
                      <td className="py-3.5 px-4 font-medium text-gray-100">
                        <div className="flex flex-col">
                          <span className={task.status === 'Done' ? 'line-through text-gray-500' : 'text-gray-200'}>
                            {task.title}
                          </span>
                          {task.description && (
                            <span className="text-xs text-gray-400 mt-0.5 line-clamp-1">{task.description}</span>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-xs font-mono text-gray-300">
                        {getProjectName(task.projectId)}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`text-[10px] px-2 py-0.5 rounded font-mono ${getPriorityStyle(task.priority)}`}>
                          {task.priority}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-xs font-mono text-gray-400">
                        {task.dueDate}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-2 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                          {/* Column Cycle buttons */}
                          <button
                            onClick={() => {
                              const nextStatus = task.status === 'Done' ? 'In Progress' : task.status === 'In Progress' ? 'To Do' : 'Done';
                              updateTask(task.id, { status: nextStatus });
                            }}
                            className="p-1.5 hover:bg-white/5 text-gray-400 hover:text-indigo-400 rounded cursor-pointer"
                            title="Cycle status column"
                          >
                            <ChevronRight size={14} />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm("Delete this task?")) deleteTask(task.id);
                            }}
                            className="p-1.5 hover:bg-white/5 text-gray-400 hover:text-rose-500 rounded cursor-pointer"
                            title="Delete task"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
}
