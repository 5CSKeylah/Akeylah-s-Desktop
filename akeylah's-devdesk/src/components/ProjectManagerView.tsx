import React, { useState } from 'react';
import { 
  Plus, Trash2, Calendar, FolderGit2, AlertCircle, 
  CheckSquare, Edit3, X, Save, TrendingUp
} from 'lucide-react';
import { useStore } from '../store';
import { Project } from '../types';

export default function ProjectManagerView() {
  const { 
    projects, tasks, addProject, updateProject, deleteProject, addTask
  } = useStore();

  const [showAddForm, setShowAddForm] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  // New Project State
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<'Planning' | 'In Progress' | 'Completed' | 'On Hold'>('Planning');
  const [deadline, setDeadline] = useState('');
  const [priority, setPriority] = useState<'Low' | 'Medium' | 'High'>('Medium');
  const [progress, setProgress] = useState(0);

  // Related Task Form State
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState<'Low' | 'Medium' | 'High'>('Medium');
  const [newTaskDueDate, setNewTaskDueDate] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    addProject({
      name,
      description,
      status,
      deadline: deadline || new Date().toISOString().split('T')[0],
      priority,
      progress
    });

    // Reset Form
    setName('');
    setDescription('');
    setStatus('Planning');
    setDeadline('');
    setPriority('Medium');
    setProgress(0);
    setShowAddForm(false);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject) return;
    updateProject(editingProject.id, editingProject);
    if (selectedProject?.id === editingProject.id) {
      setSelectedProject(editingProject);
    }
    setEditingProject(null);
  };

  const handleAddProjectTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProject || !newTaskTitle.trim()) return;

    addTask({
      projectId: selectedProject.id,
      title: newTaskTitle.trim(),
      description: 'Project task',
      dueDate: newTaskDueDate || new Date().toISOString().split('T')[0],
      priority: newTaskPriority,
      status: 'To Do'
    });

    setNewTaskTitle('');
    setNewTaskPriority('Medium');
    setNewTaskDueDate('');
  };

  const getProjectTasks = (projectId: string) => {
    return tasks.filter(t => t.projectId === projectId);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* View Header */}
      <div className="flex items-center justify-between border-b border-border-dark pb-4">
        <div>
          <h1 className="font-display font-bold text-2xl text-white flex items-center gap-2">
            <FolderGit2 className="text-indigo-400" size={24} /> Project Manager
          </h1>
          <p className="text-gray-400 text-sm mt-1">Design, execute, and monitor active application scopes.</p>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-medium flex items-center gap-2 transition-all cursor-pointer"
        >
          <Plus size={16} /> New Project
        </button>
      </div>

      {/* Grid Layout: Left Projects List, Right Project Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Project Grid / List */}
        <div className="lg:col-span-2 space-y-4">
          
          {/* Quick Creator Dialog */}
          {showAddForm && (
            <div className="p-5 bg-bg-card border border-indigo-500/30 rounded-2xl space-y-4 animate-fade-in relative">
              <button 
                onClick={() => setShowAddForm(false)}
                className="absolute top-4 right-4 text-gray-500 hover:text-gray-300"
              >
                <X size={18} />
              </button>
              <h3 className="text-base font-semibold text-white">Create New Project Scope</h3>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-mono text-gray-400">PROJECT NAME</label>
                    <input 
                      type="text" 
                      required
                      placeholder="e.g. ZenFlow Mobile App"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-bg-input border border-border-dark focus:border-indigo-500 rounded-xl px-3.5 py-2 text-sm text-gray-200 outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-mono text-gray-400">TARGET DEADLINE</label>
                    <input 
                      type="date" 
                      value={deadline}
                      onChange={(e) => setDeadline(e.target.value)}
                      className="w-full bg-bg-input border border-border-dark focus:border-indigo-500 rounded-xl px-3.5 py-2 text-sm text-gray-200 outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-mono text-gray-400">SCOPE DESCRIPTION</label>
                  <textarea 
                    placeholder="Provide a high-level operational scope summary..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={2}
                    className="w-full bg-bg-input border border-border-dark focus:border-indigo-500 rounded-xl px-3.5 py-2 text-sm text-gray-200 outline-none resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-mono text-gray-400">PRIORITY LEVEL</label>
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
                    <label className="text-xs font-mono text-gray-400">INITIAL STATUS</label>
                    <select 
                      value={status}
                      onChange={(e) => setStatus(e.target.value as any)}
                      className="w-full bg-bg-input border border-border-dark focus:border-indigo-500 rounded-xl px-3 py-2 text-sm text-gray-200 outline-none"
                    >
                      <option value="Planning">Planning</option>
                      <option value="In Progress">In Progress</option>
                      <option value="On Hold">On Hold</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-mono text-gray-400">PROGRESS ({progress}%)</label>
                    <input 
                      type="range" 
                      min="0" 
                      max="100" 
                      value={progress}
                      onChange={(e) => setProgress(Number(e.target.value))}
                      className="w-full h-8 cursor-pointer accent-indigo-500"
                    />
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
                    Launch Project
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Edit Form */}
          {editingProject && (
            <div className="p-5 bg-bg-card border border-amber-500/30 rounded-2xl space-y-4">
              <h3 className="text-base font-semibold text-white flex items-center gap-2">
                <Edit3 size={16} className="text-amber-400" /> Edit Project Scope
              </h3>
              <form onSubmit={handleSaveEdit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-mono text-gray-400">NAME</label>
                    <input 
                      type="text" 
                      required
                      value={editingProject.name}
                      onChange={(e) => setEditingProject({ ...editingProject, name: e.target.value })}
                      className="w-full bg-bg-input border border-border-dark focus:border-indigo-500 rounded-xl px-3.5 py-2 text-sm text-gray-200 outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-mono text-gray-400">DEADLINE</label>
                    <input 
                      type="date" 
                      value={editingProject.deadline}
                      onChange={(e) => setEditingProject({ ...editingProject, deadline: e.target.value })}
                      className="w-full bg-bg-input border border-border-dark focus:border-indigo-500 rounded-xl px-3.5 py-2 text-sm text-gray-200 outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-mono text-gray-400">DESCRIPTION</label>
                  <textarea 
                    value={editingProject.description}
                    onChange={(e) => setEditingProject({ ...editingProject, description: e.target.value })}
                    rows={2}
                    className="w-full bg-bg-input border border-border-dark focus:border-indigo-500 rounded-xl px-3.5 py-2 text-sm text-gray-200 outline-none resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-mono text-gray-400">PRIORITY</label>
                    <select 
                      value={editingProject.priority}
                      onChange={(e) => setEditingProject({ ...editingProject, priority: e.target.value as any })}
                      className="w-full bg-bg-input border border-border-dark focus:border-indigo-500 rounded-xl px-3 py-2 text-sm text-gray-200 outline-none"
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-mono text-gray-400">STATUS</label>
                    <select 
                      value={editingProject.status}
                      onChange={(e) => setEditingProject({ ...editingProject, status: e.target.value as any })}
                      className="w-full bg-bg-input border border-border-dark focus:border-indigo-500 rounded-xl px-3 py-2 text-sm text-gray-200 outline-none"
                    >
                      <option value="Planning">Planning</option>
                      <option value="In Progress">In Progress</option>
                      <option value="On Hold">On Hold</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-mono text-gray-400">PROGRESS ({editingProject.progress}%)</label>
                    <input 
                      type="range" 
                      min="0" 
                      max="100" 
                      value={editingProject.progress}
                      onChange={(e) => setEditingProject({ ...editingProject, progress: Number(e.target.value) })}
                      className="w-full h-8 cursor-pointer accent-indigo-500"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2">
                  <button 
                    type="button" 
                    onClick={() => setEditingProject(null)}
                    className="px-4 py-2 bg-white/5 text-gray-300 rounded-xl text-sm"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Save size={14} /> Save Scope
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Project Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {projects.map((project) => {
              const projectTasks = getProjectTasks(project.id);
              const doneTasks = projectTasks.filter(t => t.status === 'Done').length;
              
              return (
                <div 
                  key={project.id}
                  onClick={() => setSelectedProject(project)}
                  className={`p-5 bg-bg-card border rounded-2xl hover:scale-[1.01] transition-all duration-200 cursor-pointer ${
                    selectedProject?.id === project.id 
                      ? 'border-indigo-500 ring-1 ring-indigo-500/20 shadow-[0_0_20px_rgba(99,102,241,0.05)]' 
                      : 'border-border-dark'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono tracking-wider ${
                      project.status === 'Completed' ? 'bg-emerald-500/10 text-emerald-400' :
                      project.status === 'In Progress' ? 'bg-indigo-500/10 text-indigo-400' :
                      project.status === 'On Hold' ? 'bg-amber-500/10 text-amber-400' : 'bg-gray-500/10 text-gray-400'
                    }`}>
                      {project.status.toUpperCase()}
                    </span>
                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                      project.priority === 'High' ? 'bg-rose-500/10 text-rose-400' :
                      project.priority === 'Medium' ? 'bg-amber-500/10 text-amber-400' : 'bg-gray-500/10 text-gray-400'
                    }`}>
                      {project.priority} PRIORITY
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-gray-100 mt-3 font-display truncate">{project.name}</h3>
                  <p className="text-xs text-gray-400 mt-1 line-clamp-2 leading-relaxed h-8">{project.description}</p>

                  {/* Tasks Metrics */}
                  <div className="flex items-center gap-4 mt-4 text-[11px] font-mono text-gray-500">
                    <span className="flex items-center gap-1">
                      <CheckSquare size={12} className="text-gray-400" /> {doneTasks}/{projectTasks.length} Tasks
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar size={12} className="text-gray-400" /> Due {project.deadline}
                    </span>
                  </div>

                  {/* Visual Progress bar */}
                  <div className="mt-4 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-mono text-gray-500">
                      <span>PROJECT METRICS</span>
                      <span className="text-gray-300 font-bold">{project.progress}%</span>
                    </div>
                    <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-indigo-500 rounded-full transition-all duration-300" 
                        style={{ width: `${project.progress}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Edit / Trash Actions */}
                  <div className="flex items-center justify-end gap-2.5 mt-4 pt-3 border-t border-white/[0.03]" onClick={e => e.stopPropagation()}>
                    <button
                      onClick={() => setEditingProject(project)}
                      className="p-1.5 text-gray-400 hover:text-amber-400 hover:bg-white/5 rounded-lg transition-colors cursor-pointer"
                      title="Edit project scope"
                    >
                      <Edit3 size={14} />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`Are you sure you want to delete "${project.name}"? This deletes all associated tasks!`)) {
                          deleteProject(project.id);
                          if (selectedProject?.id === project.id) setSelectedProject(null);
                        }
                      }}
                      className="p-1.5 text-gray-400 hover:text-rose-500 hover:bg-white/5 rounded-lg transition-colors cursor-pointer"
                      title="Delete project"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

        </div>

        {/* Right Details Panel */}
        <div className="space-y-6">
          {selectedProject ? (
            <div className="p-5 bg-bg-card border border-border-dark rounded-2xl space-y-5 animate-fade-in">
              <div className="border-b border-border-dark pb-3">
                <span className="text-[10px] font-mono text-indigo-400 tracking-wider">PROJECT DETAIL CONSOLE</span>
                <h2 className="text-lg font-bold text-white mt-1 font-display">{selectedProject.name}</h2>
                <p className="text-xs text-gray-400 mt-2 leading-relaxed">{selectedProject.description}</p>
              </div>

              {/* Quick statistics */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-white/[0.01] border border-border-dark rounded-xl text-center">
                  <span className="block text-[10px] font-mono text-gray-500">TASKS</span>
                  <span className="text-lg font-bold font-mono text-white">{getProjectTasks(selectedProject.id).length}</span>
                </div>
                <div className="p-3 bg-white/[0.01] border border-border-dark rounded-xl text-center">
                  <span className="block text-[10px] font-mono text-gray-500">COMPLETED</span>
                  <span className="text-lg font-bold font-mono text-emerald-400">
                    {getProjectTasks(selectedProject.id).filter(t => t.status === 'Done').length}
                  </span>
                </div>
              </div>

              {/* Tasks List */}
              <div className="space-y-3">
                <h3 className="text-xs font-mono font-bold text-gray-400 uppercase tracking-wide">Tasks List</h3>
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {getProjectTasks(selectedProject.id).length === 0 ? (
                    <div className="p-4 text-center text-xs text-gray-500 border border-dashed border-border-dark rounded-xl">
                      No tasks created for this project yet.
                    </div>
                  ) : (
                    getProjectTasks(selectedProject.id).map(task => (
                      <div key={task.id} className="p-2.5 bg-white/[0.01] border border-border-dark rounded-xl flex items-center justify-between text-xs">
                        <span className={`truncate text-gray-200 ${task.status === 'Done' ? 'line-through text-gray-500' : ''}`}>{task.title}</span>
                        <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-mono shrink-0 ${
                          task.status === 'Done' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'
                        }`}>
                          {task.status}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Add task inline form */}
              <form onSubmit={handleAddProjectTask} className="p-3 bg-white/[0.01] border border-border-dark rounded-xl space-y-2.5">
                <h4 className="text-xs font-semibold text-gray-200">Append Project Task</h4>
                <input 
                  type="text" 
                  required
                  placeholder="Task title..."
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  className="w-full bg-bg-input border border-border-dark focus:border-indigo-500 rounded-xl px-2.5 py-1.5 text-xs text-gray-200 outline-none"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input 
                    type="date"
                    value={newTaskDueDate}
                    onChange={(e) => setNewTaskDueDate(e.target.value)}
                    className="bg-bg-input border border-border-dark rounded-xl px-2.5 py-1.5 text-[11px] text-gray-400 outline-none"
                  />
                  <select
                    value={newTaskPriority}
                    onChange={(e) => setNewTaskPriority(e.target.value as any)}
                    className="bg-bg-input border border-border-dark rounded-xl px-2 py-1.5 text-[11px] text-gray-400 outline-none"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
                <button
                  type="submit"
                  className="w-full py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs rounded-xl transition-all cursor-pointer"
                >
                  Append Task
                </button>
              </form>
            </div>
          ) : (
            <div className="p-6 bg-bg-card border border-border-dark rounded-2xl text-center">
              <AlertCircle className="mx-auto text-gray-500 mb-2" size={24} />
              <h4 className="text-sm font-semibold text-gray-300">No project selected</h4>
              <p className="text-xs text-gray-500 mt-1">Select any project card on the left console to reveal full tasks, inline builders, and development progress tracking.</p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
