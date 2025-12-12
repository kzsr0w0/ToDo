
export interface Task {
  id: string;
  title: string;
  description?: string; // Added description
  completed: boolean;
  order: number; // Added for sorting
  createdAt: number;
  projectId?: string; // Optional: if undefined, it belongs to "Inbox"
  tagIds?: string[]; // Added for Tags module
  dueDate?: number; // Execution Date (Schedule module)
  deadline?: number; // Deadline Date (Deadlines module)
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  createdAt: number;
  tagIds?: string[]; // Added for Tags module
}

export interface Tag {
  id: string;
  name: string;
}

export type SuggestionFrequency = 'daily' | 'weekly' | 'monthly';

export interface Suggestion {
  id: string;
  title: string;
  frequency: SuggestionFrequency;
  frequencyValue: number; // 0-6 for weekly, 1-31 for monthly, ignored for daily
  lastActionDate?: number; // Timestamp of when it was last accepted or dismissed
}

export type ThemeColor = string;

export type CreateTaskDTO = Pick<Task, 'title'> & { projectId?: string; tagIds?: string[]; dueDate?: number; deadline?: number; description?: string };
export type UpdateTaskDTO = Partial<Pick<Task, 'title' | 'description' | 'completed' | 'projectId' | 'order' | 'tagIds' | 'dueDate' | 'deadline'>>;
export type UpdateProjectDTO = Partial<Pick<Project, 'name' | 'description' | 'tagIds'>>;
export type UpdateSuggestionDTO = Partial<Pick<Suggestion, 'title' | 'frequency' | 'frequencyValue'>>;

// Enum for future filter implementation
export enum TaskFilter {
  ALL = 'ALL',
  ACTIVE = 'ACTIVE',
  COMPLETED = 'COMPLETED',
}
