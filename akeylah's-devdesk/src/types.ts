export interface Project {
  id: string;
  name: string;
  description: string;
  status: 'Planning' | 'In Progress' | 'Completed' | 'On Hold';
  deadline: string; // YYYY-MM-DD
  priority: 'Low' | 'Medium' | 'High';
  progress: number; // 0 - 100
  createdAt: string;
}

export interface Task {
  id: string;
  projectId: string; // empty string if general task
  title: string;
  description: string;
  dueDate: string; // YYYY-MM-DD
  priority: 'Low' | 'Medium' | 'High';
  status: 'To Do' | 'In Progress' | 'Done';
  completedDate?: string;
}

export interface LearningTopic {
  id: string;
  name: string;
  category: 'Language' | 'Framework' | 'Certification' | 'Course' | 'Other';
  progress: number; // 0 - 100
  notes: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced' | 'Master';
  lastStudied?: string;
  targetDate?: string; // YYYY-MM-DD
}

export interface Note {
  id: string;
  title: string;
  content: string; // markdown support
  folder: string; // e.g. "Work", "Personal", "Ideas", "General"
  tags: string[];
  updatedAt: string;
}

export interface Bookmark {
  id: string;
  title: string;
  url: string;
  category: 'Documentation' | 'GitHub' | 'API' | 'Video' | 'Resource' | 'Tools';
  description: string;
  tags: string[];
  isFavorite: boolean;
}

export interface ProjectPlan {
  id: string;
  title: string;
  overview: string;
  outline: string; // markdown text outline
  techStack: string[];
  milestones: { text: string; completed: boolean }[];
  relatedTasks: string[]; // task IDs
  relatedNotes: string[]; // note IDs
  relatedBookmarks: string[]; // bookmark IDs
}

export interface CodeSnippet {
  id: string;
  title: string;
  code: string;
  language: string; // html, css, javascript, typescript, react, python, shell, sql, etc.
  description: string;
  tags: string[];
}

export interface FlowNode {
  id: string;
  type?: string;
  position: { x: number; y: number };
  data: { label: string };
}

export interface FlowEdge {
  id: string;
  source: string;
  target: string;
  animated?: boolean;
}

export interface Flowchart {
  id: string;
  title: string;
  description: string;
  nodes: FlowNode[];
  edges: FlowEdge[];
  createdAt: string;
}
