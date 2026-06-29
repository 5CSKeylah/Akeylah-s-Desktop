import React, { useState } from 'react';
import { 
  Sparkles, Plus, Trash2, Edit3, X, Save, 
  ListTodo, Info, Link, FileText, Check, AlertCircle, LayoutList
} from 'lucide-react';
import { useStore } from '../store';
import { ProjectPlan } from '../types';

export default function ProjectPlannerView() {
  const { 
    projectPlans, addProjectPlan, updateProjectPlan, deleteProjectPlan,
    notes, bookmarks, tasks
  } = useStore();

  const [selectedPlan, setSelectedPlan] = useState<ProjectPlan | null>(projectPlans[0] || null);
  const [showAddForm, setShowAddForm] = useState(false);

  // New Plan form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [techStack, setTechStack] = useState('');
  const [outline, setOutline] = useState('');

  // Active milestones edit state
  const [newMilestoneText, setNewMilestoneText] = useState('');

  const handleCreatePlan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const parsedTech = techStack.split(',').map(s => s.trim()).filter(s => s.length > 0);

    const newPlan = {
      title: title.trim(),
      overview: description.trim(),
      techStack: parsedTech,
      outline: outline.trim() || 'No outline provided yet.',
      milestones: [
        { text: 'Initial design scope', completed: false },
        { text: 'Mockup database models', completed: false }
      ],
      relatedTasks: [],
      relatedNotes: [],
      relatedBookmarks: []
    };

    addProjectPlan(newPlan);

    // Reset Form & auto-select latest plan
    setTitle('');
    setDescription('');
    setTechStack('');
    setOutline('');
    setShowAddForm(false);

    setTimeout(() => {
      const latest = useStore.getState().projectPlans;
      const created = latest[latest.length - 1];
      if (created) setSelectedPlan(created);
    }, 50);
  };

  const handleAddMilestone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlan || !newMilestoneText.trim()) return;

    const updatedMilestones = [
      ...selectedPlan.milestones,
      { text: newMilestoneText.trim(), completed: false }
    ];

    updateProjectPlan(selectedPlan.id, { milestones: updatedMilestones });
    setSelectedPlan({ ...selectedPlan, milestones: updatedMilestones });
    setNewMilestoneText('');
  };

  const handleToggleMilestone = (index: number) => {
    if (!selectedPlan) return;

    const updatedMilestones = selectedPlan.milestones.map((milestone, idx) => 
      idx === index ? { ...milestone, completed: !milestone.completed } : milestone
    );

    updateProjectPlan(selectedPlan.id, { milestones: updatedMilestones });
    setSelectedPlan({ ...selectedPlan, milestones: updatedMilestones });
  };

  const handleDeleteMilestone = (index: number) => {
    if (!selectedPlan) return;

    const updatedMilestones = selectedPlan.milestones.filter((_, idx) => idx !== index);

    updateProjectPlan(selectedPlan.id, { milestones: updatedMilestones });
    setSelectedPlan({ ...selectedPlan, milestones: updatedMilestones });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* View Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border-dark pb-4">
        <div>
          <h1 className="font-display font-bold text-2xl text-white flex items-center gap-2">
            <LayoutList className="text-indigo-400" size={24} /> Project Planner
          </h1>
          <p className="text-gray-400 text-sm mt-1">Brainstorm features, structure architectural outlines, and define milestones.</p>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-semibold flex items-center gap-2 transition-all cursor-pointer"
        >
          <Plus size={16} /> New SaaS Draft
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Left Side: Draft list */}
        <div className="space-y-4">
          <div className="p-4 bg-bg-card border border-border-dark rounded-2xl space-y-3">
            <h3 className="text-[11px] font-mono font-bold text-gray-500 uppercase tracking-wider">
              Product Drafts ({projectPlans.length})
            </h3>

            <div className="space-y-1.5 max-h-[500px] overflow-y-auto">
              {projectPlans.map((plan) => (
                <div
                  key={plan.id}
                  onClick={() => setSelectedPlan(plan)}
                  className={`p-3 border rounded-xl hover:bg-white/[0.01] cursor-pointer transition-all flex items-center justify-between ${
                    selectedPlan?.id === plan.id 
                      ? 'border-indigo-500 bg-indigo-600/[0.03]' 
                      : 'border-border-dark'
                  }`}
                >
                  <div className="overflow-hidden pr-2">
                    <h4 className="text-xs font-semibold text-gray-200 truncate">{plan.title}</h4>
                    <span className="text-[9px] text-gray-500 font-mono">Milestones: {plan.milestones.length}</span>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm(`Delete plan draft "${plan.title}"?`)) {
                        deleteProjectPlan(plan.id);
                        setSelectedPlan(null);
                      }
                    }}
                    className="p-1 text-gray-500 hover:text-rose-500 rounded hover:bg-white/5 transition-colors cursor-pointer"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side: Editor/Outline Detail */}
        <div className="lg:col-span-3">
          {showAddForm ? (
            /* Create Form */
            <div className="p-5 bg-bg-card border border-indigo-500/30 rounded-2xl space-y-4 animate-fade-in relative">
              <button 
                onClick={() => setShowAddForm(false)}
                className="absolute top-4 right-4 text-gray-500 hover:text-gray-300"
              >
                <X size={18} />
              </button>
              <h3 className="text-base font-semibold text-white">Create SaaS Product Blueprint</h3>
              <form onSubmit={handleCreatePlan} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-mono text-gray-400">PRODUCT TITLE</label>
                    <input 
                      type="text" 
                      required
                      placeholder="e.g. ZenFlow - Meditation Companion"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full bg-bg-input border border-border-dark focus:border-indigo-500 rounded-xl px-3.5 py-2 text-sm text-gray-200 outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-mono text-gray-400">TECH STACK (COMMA SEPARATED)</label>
                    <input 
                      type="text" 
                      placeholder="React, Tailwind, Firebase, Gemini API"
                      value={techStack}
                      onChange={(e) => setTechStack(e.target.value)}
                      className="w-full bg-bg-input border border-border-dark focus:border-indigo-500 rounded-xl px-3.5 py-2 text-sm text-gray-200 outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-mono text-gray-400">SHORT CONCEPT SUMMARY</label>
                  <input 
                    type="text" 
                    placeholder="Provide a quick one-liner concept pitch..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full bg-bg-input border border-border-dark focus:border-indigo-500 rounded-xl px-3.5 py-2 text-sm text-gray-200 outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-mono text-gray-400">PRODUCT CONCEPT OUTLINE & SPECS</label>
                  <textarea 
                    placeholder="Define features, endpoints, target audiences, and initial architectural roadmap details..."
                    value={outline}
                    onChange={(e) => setOutline(e.target.value)}
                    rows={6}
                    className="w-full bg-bg-input border border-border-dark focus:border-indigo-500 rounded-xl p-3 text-xs text-gray-200 outline-none resize-none font-mono"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button 
                    type="button" 
                    onClick={() => setShowAddForm(false)}
                    className="px-4 py-2 bg-white/5 text-gray-300 rounded-xl text-sm"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-semibold cursor-pointer"
                  >
                    Save Blueprint
                  </button>
                </div>
              </form>
            </div>
          ) : selectedPlan ? (
            /* Active Plan Detail View */
            <div className="space-y-6">
              {/* Card info */}
              <div className="p-5 bg-bg-card border border-border-dark rounded-2xl space-y-4">
                <div className="border-b border-border-dark pb-3">
                  <span className="text-[10px] font-mono text-indigo-400 font-bold uppercase tracking-wider">PRODUCT OUTLINE SPECS</span>
                  <h2 className="text-xl font-bold text-white mt-1 font-display">{selectedPlan.title}</h2>
                  <p className="text-xs text-gray-400 mt-2 leading-relaxed">{selectedPlan.overview}</p>
                </div>

                {/* Tech stacks */}
                <div className="flex flex-wrap gap-2">
                  {selectedPlan.techStack.map((tech, i) => (
                    <span key={i} className="text-[10px] bg-indigo-500/10 text-indigo-400 px-2.5 py-0.5 rounded font-mono font-bold uppercase">
                      {tech}
                    </span>
                  ))}
                </div>

                {/* Conceptual Specs */}
                <div className="space-y-2">
                  <h3 className="text-xs font-mono font-bold text-gray-500 uppercase tracking-wide">Conceptual Specifications</h3>
                  <div className="p-4 bg-bg-sidebar/40 border border-border-dark rounded-xl font-mono text-xs text-gray-300 whitespace-pre-wrap leading-relaxed max-h-52 overflow-y-auto">
                    {selectedPlan.outline}
                  </div>
                </div>
              </div>

              {/* Milestones Checklist Container */}
              <div className="p-5 bg-bg-card border border-border-dark rounded-2xl space-y-4">
                <h3 className="text-xs font-mono font-bold text-gray-400 uppercase tracking-wide">Milestones checklist</h3>

                {/* Quick Add Milestone Form */}
                <form onSubmit={handleAddMilestone} className="flex gap-2">
                  <input 
                    type="text" 
                    required
                    placeholder="Add operational milestone target..."
                    value={newMilestoneText}
                    onChange={(e) => setNewMilestoneText(e.target.value)}
                    className="flex-1 bg-bg-input border border-border-dark focus:border-indigo-500 rounded-xl px-3.5 py-2 text-sm text-gray-200 outline-none"
                  />
                  <button 
                    type="submit"
                    className="px-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-semibold transition-colors cursor-pointer"
                  >
                    Add
                  </button>
                </form>

                {/* Milestone Checklist Items */}
                <div className="space-y-2">
                  {selectedPlan.milestones.length === 0 ? (
                    <div className="text-center p-4 text-xs text-gray-500 border border-dashed border-border-dark rounded-xl">
                      No milestones specified yet. Define some goals above!
                    </div>
                  ) : (
                    selectedPlan.milestones.map((milestone, i) => (
                      <div 
                        key={i}
                        className="p-3 bg-white/[0.01] border border-border-dark hover:border-white/10 rounded-xl flex items-center justify-between gap-3 group transition-all"
                      >
                        <div className="flex items-center gap-3 overflow-hidden">
                          <button
                            type="button"
                            onClick={() => handleToggleMilestone(i)}
                            className={`w-4 h-4 rounded border flex items-center justify-center cursor-pointer transition-all ${
                              milestone.completed 
                                ? 'bg-indigo-600 border-indigo-600 text-white' 
                                : 'border-border-dark hover:border-indigo-500'
                            }`}
                          >
                            {milestone.completed && <Check size={11} strokeWidth={3} />}
                          </button>
                          <span className={`text-xs text-gray-200 truncate ${milestone.completed ? 'line-through text-gray-500' : ''}`}>
                            {milestone.text}
                          </span>
                        </div>

                        <button
                          onClick={() => handleDeleteMilestone(i)}
                          className="p-1 text-gray-500 hover:text-rose-500 hover:bg-white/5 rounded transition-colors cursor-pointer opacity-100 md:opacity-0 md:group-hover:opacity-100"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-8 bg-bg-card border border-border-dark rounded-2xl text-center flex flex-col items-center justify-center h-48">
              <AlertCircle className="text-gray-500 mb-2" size={24} />
              <h4 className="text-sm font-semibold text-gray-300">No Blueprint Active</h4>
              <p className="text-xs text-gray-500 mt-1">Select a SaaS draft on the left panel or click 'New SaaS Draft' to brainstorm concepts.</p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
