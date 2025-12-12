
import { Task, Project, Tag, Suggestion, SuggestionFrequency, CreateTaskDTO, UpdateTaskDTO, UpdateProjectDTO, UpdateSuggestionDTO } from '../types';

/**
 * SIMULATED BACKEND
 */

const TASKS_KEY = 'todo_app_tasks';
const PROJECTS_KEY = 'todo_app_projects';
const TAGS_KEY = 'todo_app_tags';
const SUGGESTIONS_KEY = 'todo_app_suggestions';

// Helper to simulate network delay
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const taskService = {
  // --- TASKS ---

  async getAll(): Promise<Task[]> {
    await delay(50);
    const data = localStorage.getItem(TASKS_KEY);
    return data ? JSON.parse(data) : [];
  },

  async create(dto: CreateTaskDTO): Promise<Task> {
    await delay(50);
    const tasks = await taskService.getAll();
    
    // Calculate new order (max order in current scope + 1)
    const maxOrder = tasks.length > 0 
      ? Math.max(...tasks.map(t => t.order || 0)) 
      : 0;

    const newTask: Task = {
      id: crypto.randomUUID(),
      title: dto.title,
      description: dto.description || '',
      completed: false,
      order: maxOrder + 100, 
      createdAt: Date.now(),
      projectId: dto.projectId,
      tagIds: dto.tagIds || [],
      dueDate: dto.dueDate,
      deadline: dto.deadline
    };

    const updatedTasks = [newTask, ...tasks];
    localStorage.setItem(TASKS_KEY, JSON.stringify(updatedTasks));
    return newTask;
  },

  async update(id: string, dto: UpdateTaskDTO): Promise<Task> {
    await delay(50);
    const tasks = await taskService.getAll();
    const taskIndex = tasks.findIndex((t) => t.id === id);

    if (taskIndex === -1) {
      throw new Error(`Task with id ${id} not found`);
    }

    const updatedTask = { ...tasks[taskIndex], ...dto };
    tasks[taskIndex] = updatedTask;
    
    localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
    return updatedTask;
  },

  async delete(id: string): Promise<void> {
    await delay(50);
    const tasks = await taskService.getAll();
    const filteredTasks = tasks.filter((t) => t.id !== id);
    localStorage.setItem(TASKS_KEY, JSON.stringify(filteredTasks));
  },

  async reorderTasks(tasksToUpdate: {id: string, order: number}[]): Promise<void> {
    await delay(50); 
    const allTasks = await taskService.getAll();
    
    const updatesMap = new Map(tasksToUpdate.map(t => [t.id, t.order]));

    const updatedTasks = allTasks.map(t => {
      if (updatesMap.has(t.id)) {
        return { ...t, order: updatesMap.get(t.id)! };
      }
      return t;
    });

    localStorage.setItem(TASKS_KEY, JSON.stringify(updatedTasks));
  },

  // --- PROJECTS ---

  async getProjects(): Promise<Project[]> {
    await delay(50);
    const data = localStorage.getItem(PROJECTS_KEY);
    return data ? JSON.parse(data) : [];
  },

  async createProject(name: string): Promise<Project> {
    await delay(50);
    const projects = await taskService.getProjects();
    
    const newProject: Project = {
      id: crypto.randomUUID(),
      name,
      description: '',
      createdAt: Date.now(),
      tagIds: []
    };

    const updatedProjects = [...projects, newProject];
    localStorage.setItem(PROJECTS_KEY, JSON.stringify(updatedProjects));
    return newProject;
  },

  async updateProject(id: string, dto: UpdateProjectDTO): Promise<Project> {
    await delay(50);
    const projects = await taskService.getProjects();
    const index = projects.findIndex(p => p.id === id);

    if (index === -1) {
      throw new Error(`Project with id ${id} not found`);
    }

    const updatedProject = { ...projects[index], ...dto };
    projects[index] = updatedProject;

    localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
    return updatedProject;
  },

  async deleteProject(id: string): Promise<void> {
    await delay(50);
    const projects = await taskService.getProjects();
    const filteredProjects = projects.filter(p => p.id !== id);
    localStorage.setItem(PROJECTS_KEY, JSON.stringify(filteredProjects));

    const tasks = await taskService.getAll();
    const updatedTasks = tasks.map(t => 
      t.projectId === id ? { ...t, projectId: undefined } : t
    );
    localStorage.setItem(TASKS_KEY, JSON.stringify(updatedTasks));
  },

  // --- TAGS ---

  async getTags(): Promise<Tag[]> {
    await delay(50);
    const data = localStorage.getItem(TAGS_KEY);
    return data ? JSON.parse(data) : [];
  },

  async createTag(name: string): Promise<Tag> {
    await delay(50);
    const tags = await taskService.getTags();
    
    // Simple deduplication
    const existing = tags.find(t => t.name.toLowerCase() === name.toLowerCase());
    if (existing) return existing;

    const newTag: Tag = {
      id: crypto.randomUUID(),
      name
    };

    const updatedTags = [...tags, newTag];
    localStorage.setItem(TAGS_KEY, JSON.stringify(updatedTags));
    return newTag;
  },

  // --- SUGGESTIONS ---

  async getSuggestions(): Promise<Suggestion[]> {
    await delay(50);
    const data = localStorage.getItem(SUGGESTIONS_KEY);
    return data ? JSON.parse(data) : [];
  },

  async createSuggestion(title: string, frequency: SuggestionFrequency, frequencyValue: number): Promise<Suggestion> {
    await delay(50);
    const suggestions = await taskService.getSuggestions();
    
    const newSuggestion: Suggestion = {
      id: crypto.randomUUID(),
      title,
      frequency,
      frequencyValue
    };

    const updatedSuggestions = [...suggestions, newSuggestion];
    localStorage.setItem(SUGGESTIONS_KEY, JSON.stringify(updatedSuggestions));
    return newSuggestion;
  },

  async updateSuggestion(id: string, dto: UpdateSuggestionDTO): Promise<Suggestion> {
    await delay(50);
    const suggestions = await taskService.getSuggestions();
    const index = suggestions.findIndex(s => s.id === id);

    if (index === -1) {
      throw new Error(`Suggestion with id ${id} not found`);
    }

    const updated = { ...suggestions[index], ...dto };
    suggestions[index] = updated;

    localStorage.setItem(SUGGESTIONS_KEY, JSON.stringify(suggestions));
    return updated;
  },

  async deleteSuggestion(id: string): Promise<void> {
    await delay(50);
    const suggestions = await taskService.getSuggestions();
    const filtered = suggestions.filter(s => s.id !== id);
    localStorage.setItem(SUGGESTIONS_KEY, JSON.stringify(filtered));
  },

  async updateSuggestionActionDate(id: string, timestamp: number): Promise<void> {
    await delay(50);
    const suggestions = await taskService.getSuggestions();
    const updated = suggestions.map(s => 
      s.id === id ? { ...s, lastActionDate: timestamp } : s
    );
    localStorage.setItem(SUGGESTIONS_KEY, JSON.stringify(updated));
  }
};
