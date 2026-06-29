import { create } from 'zustand';
import { 
  Project, Task, LearningTopic, Note, Bookmark, 
  ProjectPlan, CodeSnippet, Flowchart 
} from './types';

interface DevDeskStore {
  projects: Project[];
  tasks: Task[];
  learningTopics: LearningTopic[];
  notes: Note[];
  bookmarks: Bookmark[];
  projectPlans: ProjectPlan[];
  snippets: CodeSnippet[];
  flowcharts: Flowchart[];
  activeTab: string;
  globalSearch: string;
  sidebarCollapsed: boolean;

  // Actions
  setTab: (tab: string) => void;
  setSearch: (query: string) => void;
  toggleSidebar: () => void;

  // Project Actions
  addProject: (project: Omit<Project, 'id' | 'createdAt'>) => void;
  updateProject: (id: string, updates: Partial<Project>) => void;
  deleteProject: (id: string) => void;

  // Task Actions
  addTask: (task: Omit<Task, 'id'>) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;

  // Learning Actions
  addLearningTopic: (topic: Omit<LearningTopic, 'id'>) => void;
  updateLearningTopic: (id: string, updates: Partial<LearningTopic>) => void;
  deleteLearningTopic: (id: string) => void;

  // Note Actions
  addNote: (note: Omit<Note, 'id' | 'updatedAt'>) => void;
  updateNote: (id: string, updates: Partial<Note>) => void;
  deleteNote: (id: string) => void;

  // Bookmark Actions
  addBookmark: (bookmark: Omit<Bookmark, 'id'>) => void;
  updateBookmark: (id: string, updates: Partial<Bookmark>) => void;
  deleteBookmark: (id: string) => void;

  // Project Plan Actions
  addProjectPlan: (plan: Omit<ProjectPlan, 'id'>) => void;
  updateProjectPlan: (id: string, updates: Partial<ProjectPlan>) => void;
  deleteProjectPlan: (id: string) => void;

  // Snippet Actions
  addSnippet: (snippet: Omit<CodeSnippet, 'id'>) => void;
  updateSnippet: (id: string, updates: Partial<CodeSnippet>) => void;
  deleteSnippet: (id: string) => void;

  // Flowchart Actions
  addFlowchart: (flowchart: Flowchart) => void;
  updateFlowchart: (id: string, updates: Partial<Flowchart>) => void;
  deleteFlowchart: (id: string) => void;
}

const INITIAL_PROJECTS: Project[] = [
  {
    id: 'p-1',
    name: 'Akeylah\'s DevDesk Workspace',
    description: 'A personal high-end unified developer dashboard featuring task planners, rich knowledge notes, syntax libraries, and AI-assisted layout maps.',
    status: 'In Progress',
    deadline: '2026-07-15',
    priority: 'High',
    progress: 75,
    createdAt: '2026-06-20',
  },
  {
    id: 'p-2',
    name: 'Aura Styling Framework',
    description: 'A utilities-driven glassmorphic web design standard compiled on top of clean Tailwind tokens, ideal for creating glowing cyberpunk mockups.',
    status: 'Planning',
    deadline: '2026-08-10',
    priority: 'Medium',
    progress: 15,
    createdAt: '2026-06-25',
  },
  {
    id: 'p-3',
    name: 'Sandboxed Polyglot Compiler',
    description: 'In-browser isolated shell environment executing client-side sandboxed TypeScript, Python, and SQL snippets with visual execution metrics.',
    status: 'On Hold',
    deadline: '2026-11-20',
    priority: 'High',
    progress: 40,
    createdAt: '2026-06-15',
  }
];

const INITIAL_TASKS: Task[] = [
  {
    id: 't-1',
    projectId: 'p-1',
    title: 'Migrate state synchronization backend to custom Express server',
    description: 'Wire up the server.ts entry point supporting HMR disables, proxy the Gemini flowchart parser endpoint safely, and lock server ports to 3000.',
    dueDate: '2026-06-29',
    priority: 'High',
    status: 'In Progress'
  },
  {
    id: 't-2',
    projectId: 'p-1',
    title: 'Render reactive diagram graphs using React Flow Canvas',
    description: 'Integrate canvas controls, zoom capabilities, viewport scaling, and wire up node connection triggers to manual React hook overrides.',
    dueDate: '2026-06-30',
    priority: 'High',
    status: 'To Do'
  },
  {
    id: 't-3',
    projectId: 'p-1',
    title: 'Design high-fidelity dark sidebar layouts',
    description: 'Use custom Inter & JetBrains Mono font faces, frame boundaries with sub-pixel charcoal outlines, and animate route transitions with subtle fade-ins.',
    dueDate: '2026-06-28',
    priority: 'Medium',
    status: 'Done',
    completedDate: '2026-06-28'
  },
  {
    id: 't-4',
    projectId: 'p-2',
    title: 'Draft landing page design tokens',
    description: 'Formulate glowing violet and deep amber color palettes, establish glassmorphism border-opacity thresholds, and define typography hierarchies.',
    dueDate: '2026-07-05',
    priority: 'Low',
    status: 'To Do'
  },
  {
    id: 't-5',
    projectId: 'p-3',
    title: 'Analyze WebAssembly isolation boundaries',
    description: 'Evaluate browser security sandboxing mechanisms to prevent malicious infinite loops from freezing the primary thread during compiler operations.',
    dueDate: '2026-06-25',
    priority: 'High',
    status: 'Done',
    completedDate: '2026-06-24'
  }
];

const INITIAL_LEARNING: LearningTopic[] = [
  {
    id: 'l-1',
    name: 'TypeScript Advanced Type Safety',
    category: 'Language',
    progress: 85,
    notes: 'Mastered conditional types, template literal types, and mapped utilities. Working on infer keywords inside recursive tuples.',
    level: 'Advanced',
    lastStudied: '2026-06-27',
    targetDate: '2026-06-29'
  },
  {
    id: 'l-2',
    name: 'React 19 Server Components',
    category: 'Framework',
    progress: 60,
    notes: 'Studying the new "use" hook, server actions, optimistic UI updates, and the transition api for seamless asynchronous loading.',
    level: 'Intermediate',
    lastStudied: '2026-06-28',
    targetDate: '2026-06-30'
  },
  {
    id: 'l-3',
    name: 'AWS Certified Solutions Architect',
    category: 'Certification',
    progress: 25,
    notes: 'Currently exploring AWS VPC subnetting rules, API Gateway integrations, Cognito federated pools, and DynamoDB scaling mechanisms.',
    level: 'Beginner',
    lastStudied: '2026-06-20',
    targetDate: '2026-07-05'
  }
];

const INITIAL_NOTES: Note[] = [
  {
    id: 'n-1',
    title: 'Solopreneur Micro-SaaS Blueprints',
    folder: 'Ideas',
    tags: ['SaaS', 'AI', 'SideProject'],
    content: `# Solopreneur Micro-SaaS Blueprints

A compiled list of lightweight web concepts targeting developer niches with fast time-to-market and low operating overhead.

### 1. CodeAsset.io
- **Concept:** Automated screenshot formatter tailored exclusively for developers sharing snippets on social networks.
- **Differentiator:** Autodetects themes, wraps snippets in high-quality Safari-style frames, and overlays syntax stats.
- **Stack:** Vite, Tailwind, html-to-image canvas.

### 2. MockAPI Forge
- **Concept:** 1-click mock endpoint hosting with JSON Schema validators.
- **Differentiator:** Allows injecting custom latency curves to test frontend resilience under high latency spikes.

### 3. LogViper
- **Concept:** Extremely lightweight remote log aggregator that outputs errors directly to Discord webhooks.
`,
    updatedAt: '2026-06-28T14:12:00Z'
  },
  {
    id: 'n-2',
    title: 'PostgreSQL Indexes and Query Optimization',
    folder: 'Work',
    tags: ['Database', 'SQL', 'Backend'],
    content: `# PostgreSQL Indexes & Performance Cheat Sheet

A vital summary of index architectures, tuning options, and optimization instructions.

### Index Types Recap
- **B-Tree:** Default index. Best for comparison operators (\`<\`, \`<=\`, \`=\`, \`>=\`, \`>\`).
- **GIN (Generalized Inverted Index):** Outstanding for indexing arrays, document vectors, or JSONB blocks.
- **BRIN (Block Range Index):** Phenomenally small memory foot-print. Best suited for append-only transaction logs ordered strictly by date.

### Diagnostic Command
\`\`\`sql
EXPLAIN (ANALYZE, BUFFERS)
SELECT * FROM user_activities 
WHERE activity_type = 'API_REQUEST' 
ORDER BY created_at DESC 
LIMIT 50;
\`\`\`
`,
    updatedAt: '2026-06-26T10:30:00Z'
  }
];

const INITIAL_BOOKMARKS: Bookmark[] = [
  {
    id: 'b-1',
    title: 'Tailwind CSS v4.0 Reference Docs',
    url: 'https://tailwindcss.com/docs',
    category: 'Documentation',
    description: 'Comprehensive utility handbook describing CSS import directives, dynamic theme configurations, and fluid spacing scales.',
    tags: ['CSS', 'Tailwind', 'Design'],
    isFavorite: true
  },
  {
    id: 'b-2',
    title: 'TypeScript HandBook - Mapped Types',
    url: 'https://www.typescriptlang.org/docs/handbook/2/mapped-types.html',
    category: 'Documentation',
    description: 'Detailed code syntax walkthrough showing how to translate key property templates into highly functional static safety masks.',
    tags: ['TS', 'Advanced', 'Language'],
    isFavorite: true
  },
  {
    id: 'b-3',
    title: 'GitHub: Lucide Icons Library',
    url: 'https://github.com/lucide-react',
    category: 'GitHub',
    description: 'Clean, open-source vector graphics framework featuring hundreds of responsive customizable UI markers.',
    tags: ['Icons', 'Assets', 'Frontend'],
    isFavorite: false
  },
  {
    id: 'b-4',
    title: 'RapidAPI Catalog',
    url: 'https://rapidapi.com/hub',
    category: 'API',
    description: 'Gigantic visual index containing thousands of accessible payment gateways, weather APIs, translation models, and sports feeds.',
    tags: ['APIs', 'Integration', 'Data'],
    isFavorite: false
  }
];

const INITIAL_PLANS: ProjectPlan[] = [
  {
    id: 'pl-1',
    title: 'ZenFlow: Meditation Habit App',
    overview: 'An aesthetic mobile-first React application aiming to simplify daily breath-work scheduling and reward continuous meditation streaks.',
    techStack: ['React', 'Web Audio API', 'Tailwind CSS'],
    milestones: [
      { text: 'Research Web Audio APIs', completed: true },
      { text: 'Build circular SVG animation', completed: false }
    ],
    outline: `# ZenFlow Application Outline

### 1. Value Proposition
Meditation trackers are historically bloated. ZenFlow seeks to be the antidote—a completely zero-clutter single-view application focusing solely on a breathing wheel and an automatic streak calendar.

### 2. Key Modules
- **Breathing Canvas:** SVG sine-wave pacing loop representing inhale, hold, exhale, hold phases.
- **History Tracker:** Simple calendar grid marking meditation achievements in soft mint green cells.
- **Audio Synths:** Client-side oscillator generating calming ambient frequencies to block environmental noise.

### 3. Action Plan
- [ ] Research Web Audio APIs for synth oscillators.
- [ ] Build the circular SVG pace animation.
- [ ] Persist daily sessions logs locally.
- [ ] Integrate local notifications using service workers.
`,
    relatedTasks: ['t-4'],
    relatedNotes: ['n-1'],
    relatedBookmarks: ['b-1']
  }
];

const INITIAL_SNIPPETS: CodeSnippet[] = [
  {
    id: 's-1',
    title: 'Glassmorphic Tailwind Wrapper',
    language: 'css',
    description: 'Highly polished backdrop glass overlay styling with precise thin border reflections and soft ambient shadows.',
    code: `.glass-container {
  background: rgba(17, 24, 39, 0.7);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.08);
  box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.37);
}`,
    tags: ['Tailwind', 'CSS', 'Glassmorphism', 'Card']
  },
  {
    id: 's-2',
    title: 'Custom UseLocalStorage Hook',
    language: 'typescript',
    description: 'A modern, robust React hook to securely bind state variables with browser-native local storage blocks.',
    code: `import { useState, useEffect } from 'react';

export function useLocalStorage<T>(key: string, initialValue: T): [T, (val: T) => void] {
  const [state, setState] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.warn("Storage read error:", error);
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(state));
    } catch (error) {
      console.warn("Storage write error:", error);
    }
  }, [key, state]);

  return [state, setState];
}`,
    tags: ['React', 'TS', 'Hooks', 'State']
  }
];

const INITIAL_FLOWCHARTS: Flowchart[] = [
  {
    id: 'f-1',
    title: 'Basic User Auth Flow',
    description: 'A simple demonstration of standard user registration, security tokens checking, and protected routes rerouting.',
    nodes: [
      { id: '1', position: { x: 250, y: 50 }, data: { label: 'User Landing' } },
      { id: '2', position: { x: 250, y: 150 }, data: { label: 'Check JWT Session' } },
      { id: '3', position: { x: 100, y: 250 }, data: { label: 'Go to Dashboard' } },
      { id: '4', position: { x: 400, y: 250 }, data: { label: 'Redirect to Login Form' } },
    ],
    edges: [
      { id: 'e1-2', source: '1', target: '2', animated: true },
      { id: 'e2-3', source: '2', target: '3' },
      { id: 'e2-4', source: '2', target: '4', animated: true },
    ],
    createdAt: '2026-06-28'
  }
];

// Load from localStorage or defaults
const getStoredData = () => {
  if (typeof window === 'undefined') return {};
  const stored = window.localStorage.getItem('akey_devdesk_data_v2');
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      console.error('Failed to parse storage:', e);
    }
  }
  return {};
};

const stored = getStoredData();

export const useStore = create<DevDeskStore>((set, get) => {
  const saveState = (newState: Partial<DevDeskStore>) => {
    const currentState = get();
    const merged = {
      projects: currentState.projects,
      tasks: currentState.tasks,
      learningTopics: currentState.learningTopics,
      notes: currentState.notes,
      bookmarks: currentState.bookmarks,
      projectPlans: currentState.projectPlans,
      snippets: currentState.snippets,
      flowcharts: currentState.flowcharts,
      ...newState
    };
    window.localStorage.setItem('akey_devdesk_data_v2', JSON.stringify({
      projects: merged.projects,
      tasks: merged.tasks,
      learningTopics: merged.learningTopics,
      notes: merged.notes,
      bookmarks: merged.bookmarks,
      projectPlans: merged.projectPlans,
      snippets: merged.snippets,
      flowcharts: merged.flowcharts,
    }));
  };

  return {
    projects: stored.projects || INITIAL_PROJECTS,
    tasks: stored.tasks || INITIAL_TASKS,
    learningTopics: stored.learningTopics || INITIAL_LEARNING,
    notes: stored.notes || INITIAL_NOTES,
    bookmarks: stored.bookmarks || INITIAL_BOOKMARKS,
    projectPlans: stored.projectPlans || INITIAL_PLANS,
    snippets: stored.snippets || INITIAL_SNIPPETS,
    flowcharts: stored.flowcharts || INITIAL_FLOWCHARTS,
    activeTab: 'dashboard',
    globalSearch: '',
    sidebarCollapsed: false,

    setTab: (tab) => set({ activeTab: tab }),
    setSearch: (query) => set({ globalSearch: query }),
    toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),

    // Projects CRUD
    addProject: (project) => {
      const newProject: Project = {
        ...project,
        id: `p-${Date.now()}`,
        createdAt: new Date().toISOString().split('T')[0]
      };
      const updated = [...get().projects, newProject];
      set({ projects: updated });
      saveState({ projects: updated });
    },
    updateProject: (id, updates) => {
      const updated = get().projects.map(p => p.id === id ? { ...p, ...updates } : p);
      set({ projects: updated });
      saveState({ projects: updated });
    },
    deleteProject: (id) => {
      const updated = get().projects.filter(p => p.id !== id);
      const filteredTasks = get().tasks.filter(t => t.projectId !== id);
      set({ projects: updated, tasks: filteredTasks });
      saveState({ projects: updated, tasks: filteredTasks });
    },

    // Tasks CRUD
    addTask: (task) => {
      const newTask: Task = {
        ...task,
        id: `t-${Date.now()}`
      };
      const updated = [...get().tasks, newTask];
      set({ tasks: updated });
      saveState({ tasks: updated });
    },
    updateTask: (id, updates) => {
      const updated = get().tasks.map(t => t.id === id ? { ...t, ...updates } : t);
      set({ tasks: updated });
      saveState({ tasks: updated });
    },
    deleteTask: (id) => {
      const updated = get().tasks.filter(t => t.id !== id);
      set({ tasks: updated });
      saveState({ tasks: updated });
    },

    // Learning CRUD
    addLearningTopic: (topic) => {
      const newTopic: LearningTopic = {
        ...topic,
        id: `l-${Date.now()}`
      };
      const updated = [...get().learningTopics, newTopic];
      set({ learningTopics: updated });
      saveState({ learningTopics: updated });
    },
    updateLearningTopic: (id, updates) => {
      const updated = get().learningTopics.map(l => l.id === id ? { ...l, ...updates } : l);
      set({ learningTopics: updated });
      saveState({ learningTopics: updated });
    },
    deleteLearningTopic: (id) => {
      const updated = get().learningTopics.filter(l => l.id !== id);
      set({ learningTopics: updated });
      saveState({ learningTopics: updated });
    },

    // Notes CRUD
    addNote: (note) => {
      const newNote: Note = {
        ...note,
        id: `n-${Date.now()}`,
        updatedAt: new Date().toISOString()
      };
      const updated = [...get().notes, newNote];
      set({ notes: updated });
      saveState({ notes: updated });
    },
    updateNote: (id, updates) => {
      const updated = get().notes.map(n => n.id === id ? { 
        ...n, 
        ...updates, 
        updatedAt: new Date().toISOString() 
      } : n);
      set({ notes: updated });
      saveState({ notes: updated });
    },
    deleteNote: (id) => {
      const updated = get().notes.filter(n => n.id !== id);
      set({ notes: updated });
      saveState({ notes: updated });
    },

    // Bookmarks CRUD
    addBookmark: (bookmark) => {
      const newBookmark: Bookmark = {
        ...bookmark,
        id: `b-${Date.now()}`
      };
      const updated = [...get().bookmarks, newBookmark];
      set({ bookmarks: updated });
      saveState({ bookmarks: updated });
    },
    updateBookmark: (id, updates) => {
      const updated = get().bookmarks.map(b => b.id === id ? { ...b, ...updates } : b);
      set({ bookmarks: updated });
      saveState({ bookmarks: updated });
    },
    deleteBookmark: (id) => {
      const updated = get().bookmarks.filter(b => b.id !== id);
      set({ bookmarks: updated });
      saveState({ bookmarks: updated });
    },

    // Project Plans CRUD
    addProjectPlan: (plan) => {
      const newPlan: ProjectPlan = {
        ...plan,
        id: `pl-${Date.now()}`
      };
      const updated = [...get().projectPlans, newPlan];
      set({ projectPlans: updated });
      saveState({ projectPlans: updated });
    },
    updateProjectPlan: (id, updates) => {
      const updated = get().projectPlans.map(p => p.id === id ? { ...p, ...updates } : p);
      set({ projectPlans: updated });
      saveState({ projectPlans: updated });
    },
    deleteProjectPlan: (id) => {
      const updated = get().projectPlans.filter(p => p.id !== id);
      set({ projectPlans: updated });
      saveState({ projectPlans: updated });
    },

    // Snippets CRUD
    addSnippet: (snippet) => {
      const newSnippet: CodeSnippet = {
        ...snippet,
        id: `s-${Date.now()}`
      };
      const updated = [...get().snippets, newSnippet];
      set({ snippets: updated });
      saveState({ snippets: updated });
    },
    updateSnippet: (id, updates) => {
      const updated = get().snippets.map(s => s.id === id ? { ...s, ...updates } : s);
      set({ snippets: updated });
      saveState({ snippets: updated });
    },
    deleteSnippet: (id) => {
      const updated = get().snippets.filter(s => s.id !== id);
      set({ snippets: updated });
      saveState({ snippets: updated });
    },

    // Flowcharts CRUD
    addFlowchart: (flowchart) => {
      const updated = [...get().flowcharts, flowchart];
      set({ flowcharts: updated });
      saveState({ flowcharts: updated });
    },
    updateFlowchart: (id, updates) => {
      const updated = get().flowcharts.map(f => f.id === id ? { ...f, ...updates } : f);
      set({ flowcharts: updated });
      saveState({ flowcharts: updated });
    },
    deleteFlowchart: (id) => {
      const updated = get().flowcharts.filter(f => f.id !== id);
      set({ flowcharts: updated });
      saveState({ flowcharts: updated });
    }
  };
});
