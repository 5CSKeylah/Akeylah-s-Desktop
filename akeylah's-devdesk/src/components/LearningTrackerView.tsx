import React, { useState } from 'react';
import { 
  GraduationCap, Plus, Trash2, Calendar, BookOpen, 
  Sparkles, Award, Compass, Edit3, X, Save
} from 'lucide-react';
import { useStore } from '../store';
import { LearningTopic } from '../types';

export default function LearningTrackerView() {
  const { 
    learningTopics, addLearningTopic, updateLearningTopic, deleteLearningTopic 
  } = useStore();

  const [showAddForm, setShowAddForm] = useState(false);
  const [editingTopic, setEditingTopic] = useState<LearningTopic | null>(null);

  // New Topic Form State
  const [name, setName] = useState('');
  const [category, setCategory] = useState<'Language' | 'Framework' | 'Certification' | 'Course' | 'Other'>('Language');
  const [progress, setProgress] = useState(0);
  const [level, setLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced' | 'Master'>('Intermediate');
  const [notes, setNotes] = useState('');
  const [targetDate, setTargetDate] = useState('');

  const [activeCategoryFilter, setActiveCategoryFilter] = useState<string>('all');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    addLearningTopic({
      name: name.trim(),
      category,
      progress,
      level,
      notes: notes.trim(),
      lastStudied: new Date().toISOString().split('T')[0],
      targetDate: targetDate || undefined
    });

    // Reset Form
    setName('');
    setCategory('Language');
    setProgress(0);
    setLevel('Intermediate');
    setNotes('');
    setTargetDate('');
    setShowAddForm(false);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTopic) return;

    updateLearningTopic(editingTopic.id, {
      ...editingTopic,
      lastStudied: new Date().toISOString().split('T')[0]
    });
    setEditingTopic(null);
  };

  const filteredTopics = learningTopics.filter(t => 
    activeCategoryFilter === 'all' || t.category === activeCategoryFilter
  );

  const getCategoryColor = (cat: string) => {
    switch (cat) {
      case 'Language': return 'bg-indigo-500/10 text-indigo-400';
      case 'Framework': return 'bg-purple-500/10 text-purple-400';
      case 'Certification': return 'bg-amber-500/10 text-amber-400';
      case 'Course': return 'bg-emerald-500/10 text-emerald-400';
      default: return 'bg-gray-500/10 text-gray-400';
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* View Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border-dark pb-4">
        <div>
          <h1 className="font-display font-bold text-2xl text-white flex items-center gap-2">
            <GraduationCap className="text-indigo-400" size={24} /> Learning Tracker
          </h1>
          <p className="text-gray-400 text-sm mt-1">Acquire certifications, study language stacks, and chart course progression.</p>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-semibold flex items-center gap-2 transition-all cursor-pointer"
        >
          <Plus size={16} /> Track New Topic
        </button>
      </div>

      {/* Category Filter Toolbar */}
      <div className="flex flex-wrap items-center gap-2">
        {['all', 'Language', 'Framework', 'Certification', 'Course', 'Other'].map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategoryFilter(cat)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold font-mono border transition-all cursor-pointer ${
              activeCategoryFilter === cat 
                ? 'bg-indigo-600 border-indigo-500 text-white' 
                : 'bg-bg-sidebar border-border-dark text-gray-400 hover:text-gray-200'
            }`}
          >
            {cat.toUpperCase()}
          </button>
        ))}
      </div>

      {/* Creator Form / Overlay */}
      {showAddForm && (
        <div className="p-5 bg-bg-card border border-indigo-500/30 rounded-2xl space-y-4 animate-fade-in relative">
          <button 
            onClick={() => setShowAddForm(false)}
            className="absolute top-4 right-4 text-gray-500 hover:text-gray-300"
          >
            <X size={18} />
          </button>
          <h3 className="text-base font-semibold text-white">Enroll New Learning Scope</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-gray-400">TOPIC OR SYLLABUS NAME</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Advanced Rust & WebAssembly"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-bg-input border border-border-dark focus:border-indigo-500 rounded-xl px-3.5 py-2 text-sm text-gray-200 outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-gray-400">CATEGORY TYPE</label>
                <select 
                  value={category}
                  onChange={(e) => setCategory(e.target.value as any)}
                  className="w-full bg-bg-input border border-border-dark focus:border-indigo-500 rounded-xl px-3 py-2 text-sm text-gray-200 outline-none"
                >
                  <option value="Language">Language Stack</option>
                  <option value="Framework">Framework</option>
                  <option value="Certification">Professional Certification</option>
                  <option value="Course">Online Syllabus/Course</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-gray-400">LEVEL OF COMPETENCE</label>
                <select 
                  value={level}
                  onChange={(e) => setLevel(e.target.value as any)}
                  className="w-full bg-bg-input border border-border-dark focus:border-indigo-500 rounded-xl px-3 py-2 text-sm text-gray-200 outline-none"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                  <option value="Master">Master</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-gray-400">ESTIMATED PROGRESS ({progress}%)</label>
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

            <div className="space-y-1.5">
              <label className="text-xs font-mono text-gray-400">TARGET COMPLETION DATE</label>
              <input 
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="w-full bg-bg-input border border-border-dark focus:border-indigo-500 rounded-xl px-3.5 py-2 text-sm text-gray-200 outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-mono text-gray-400">STUDY NOTES & RESOURCES</label>
              <textarea 
                placeholder="List books, tutorials, course URL indices, or key theoretical milestones to master..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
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
                Start Tracking
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Editing Modal Form */}
      {editingTopic && (
        <div className="p-5 bg-bg-card border border-amber-500/30 rounded-2xl space-y-4 relative">
          <button 
            onClick={() => setEditingTopic(null)}
            className="absolute top-4 right-4 text-gray-500 hover:text-gray-300"
          >
            <X size={18} />
          </button>
          <h3 className="text-base font-semibold text-white flex items-center gap-2">
            <Edit3 size={16} className="text-amber-400" /> Edit Learning Tracker Topic
          </h3>
          <form onSubmit={handleSaveEdit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-gray-400">NAME</label>
                <input 
                  type="text" 
                  required
                  value={editingTopic.name}
                  onChange={(e) => setEditingTopic({ ...editingTopic, name: e.target.value })}
                  className="w-full bg-bg-input border border-border-dark focus:border-indigo-500 rounded-xl px-3.5 py-2 text-sm text-gray-200 outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-gray-400">LEVEL</label>
                <select 
                  value={editingTopic.level}
                  onChange={(e) => setEditingTopic({ ...editingTopic, level: e.target.value as any })}
                  className="w-full bg-bg-input border border-border-dark focus:border-indigo-500 rounded-xl px-3 py-2 text-sm text-gray-200 outline-none"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                  <option value="Master">Master</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-gray-400">PROGRESS ({editingTopic.progress}%)</label>
                <input 
                  type="range" 
                  min="0" 
                  max="100" 
                  value={editingTopic.progress}
                  onChange={(e) => setEditingTopic({ ...editingTopic, progress: Number(e.target.value) })}
                  className="w-full h-8 cursor-pointer accent-indigo-500"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-gray-400">CATEGORY</label>
                <select 
                  value={editingTopic.category}
                  onChange={(e) => setEditingTopic({ ...editingTopic, category: e.target.value as any })}
                  className="w-full bg-bg-input border border-border-dark focus:border-indigo-500 rounded-xl px-3 py-2 text-sm text-gray-200 outline-none"
                >
                  <option value="Language">Language</option>
                  <option value="Framework">Framework</option>
                  <option value="Certification">Certification</option>
                  <option value="Course">Course</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-mono text-gray-400">TARGET COMPLETION DATE</label>
              <input 
                type="date"
                value={editingTopic.targetDate || ''}
                onChange={(e) => setEditingTopic({ ...editingTopic, targetDate: e.target.value })}
                className="w-full bg-bg-input border border-border-dark focus:border-indigo-500 rounded-xl px-3.5 py-2 text-sm text-gray-200 outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-mono text-gray-400">STUDY NOTES</label>
              <textarea 
                value={editingTopic.notes}
                onChange={(e) => setEditingTopic({ ...editingTopic, notes: e.target.value })}
                rows={3}
                className="w-full bg-bg-input border border-border-dark focus:border-indigo-500 rounded-xl px-3.5 py-2 text-sm text-gray-200 outline-none resize-none"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button 
                type="button" 
                onClick={() => setEditingTopic(null)}
                className="px-4 py-2 bg-white/5 text-gray-300 rounded-xl text-sm"
              >
                Cancel
              </button>
              <button 
                type="submit"
                className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Save size={14} /> Save Progressive Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Grid List displaying topics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredTopics.map((topic) => (
          <div 
            key={topic.id} 
            className="p-5 bg-bg-card border border-border-dark rounded-2xl flex flex-col justify-between hover:border-white/15 transition-all"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <span className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full ${getCategoryColor(topic.category)}`}>
                  {topic.category.toUpperCase()}
                </span>
                <span className="text-xs font-mono text-gray-500 bg-white/5 px-2 py-0.5 rounded border border-white/5 font-semibold">
                  {topic.level.toUpperCase()}
                </span>
              </div>

              <h3 className="text-base font-bold text-gray-100 mt-3 font-display">{topic.name}</h3>
              {topic.notes && (
                <p className="text-xs text-gray-400 mt-2 leading-relaxed bg-white/[0.01] p-3 border border-white/[0.02] rounded-xl font-mono whitespace-pre-wrap">
                  {topic.notes}
                </p>
              )}
            </div>

            {/* Progress indicators and actions */}
            <div className="mt-5 space-y-4 pt-3 border-t border-white/[0.03]">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-mono text-gray-500">
                  <span className="flex items-center gap-1"><Compass size={12} /> MASTERY METRICS</span>
                  <span className="text-gray-300 font-bold">{topic.progress}%</span>
                </div>
                <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-indigo-500 rounded-full transition-all duration-300" 
                    style={{ width: `${topic.progress}%` }}
                  ></div>
                </div>
              </div>

              <div className="flex items-center justify-between text-[11px] text-gray-500 font-mono">
                <div className="flex flex-col gap-0.5">
                  <span>Last reviewed: {topic.lastStudied || 'Never'}</span>
                  {topic.targetDate && (
                    <span className="text-indigo-400/90 font-semibold">Target: {topic.targetDate}</span>
                  )}
                </div>
                
                <div className="flex gap-2 font-sans">
                  <button
                    onClick={() => setEditingTopic(topic)}
                    className="p-1.5 text-gray-400 hover:text-amber-400 hover:bg-white/5 rounded transition-colors cursor-pointer"
                    title="Edit study record"
                  >
                    <Edit3 size={14} />
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`Stop tracking "${topic.name}"?`)) deleteLearningTopic(topic.id);
                    }}
                    className="p-1.5 text-gray-400 hover:text-rose-500 hover:bg-white/5 rounded transition-colors cursor-pointer"
                    title="Delete record"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>

          </div>
        ))}
      </div>

    </div>
  );
}
