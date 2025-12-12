
import React, { useEffect, useState } from 'react';
import { Task, Project, Tag, Suggestion, SuggestionFrequency, UpdateSuggestionDTO, ThemeColor } from './types';
import { taskService } from './services/taskService';
import { AddTaskForm } from './components/AddTaskForm';
import { TaskItem } from './components/TaskItem';
import { SettingsIcon, SidebarIcon, LightbulbIcon, CheckIcon, XIcon, FlagIcon } from './components/Icons';
import { SettingsPanel } from './components/SettingsPanel';
import { ProjectList } from './components/ProjectList';
import { ProjectDescription } from './components/ProjectDescription';
import { TagPicker } from './components/TagPicker';
import { ModuleNavigation } from './components/ModuleNavigation';
import { TagList } from './components/TagList';
import { ScheduleList } from './components/ScheduleList';
import { SuggestionList } from './components/SuggestionList';
import { DeadlineList, DeadlineFilterType } from './components/DeadlineList';

// Helper type for unifying Recurring Suggestions and Deadline Tasks in the UI
interface DisplaySuggestion {
  id: string;
  title: string;
  type: 'recurring' | 'deadline';
  sourceData: Suggestion | Task;
}

const App: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Layout State
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  
  // Theme State
  const [currentTheme, setCurrentTheme] = useState<string>(() => {
    return localStorage.getItem('todo_theme') || '#000000';
  });

  const [isGradientEnabled, setIsGradientEnabled] = useState(() => {
    return localStorage.getItem('todo_gradient') === 'true';
  });

  // Module States
  const [isProjectsEnabled, setIsProjectsEnabled] = useState(() => {
    return localStorage.getItem('todo_module_projects') === 'true';
  });
  const [isTagsEnabled, setIsTagsEnabled] = useState(() => {
    return localStorage.getItem('todo_module_tags') === 'true';
  });
  const [isScheduleEnabled, setIsScheduleEnabled] = useState(() => {
    return localStorage.getItem('todo_module_schedule') === 'true';
  });
  const [isSuggestEnabled, setIsSuggestEnabled] = useState(() => {
    return localStorage.getItem('todo_module_suggest') === 'true';
  });
  const [isDeadlineEnabled, setIsDeadlineEnabled] = useState(() => {
    return localStorage.getItem('todo_module_deadline') === 'true';
  });

  // Navigation State
  const [activeView, setActiveView] = useState<'projects' | 'tags' | 'schedule' | 'suggest' | 'deadline'>(() => {
    if (localStorage.getItem('todo_module_projects') === 'true') return 'projects';
    if (localStorage.getItem('todo_module_tags') === 'true') return 'tags';
    if (localStorage.getItem('todo_module_schedule') === 'true') return 'schedule';
    if (localStorage.getItem('todo_module_suggest') === 'true') return 'suggest';
    if (localStorage.getItem('todo_module_deadline') === 'true') return 'deadline';
    return 'projects';
  });

  // Data Filter State
  const [activeProjectId, setActiveProjectId] = useState<string | undefined>(undefined);
  const [activeTagId, setActiveTagId] = useState<string | undefined>(undefined);
  const [activeDate, setActiveDate] = useState<Date>(new Date());
  const [activeDeadlineFilter, setActiveDeadlineFilter] = useState<DeadlineFilterType>('all');

  // Apply Theme
  useEffect(() => {
    document.documentElement.style.setProperty('--color-primary', currentTheme);
    localStorage.setItem('todo_theme', currentTheme);
  }, [currentTheme]);

  // Apply Gradient Setting
  useEffect(() => {
    localStorage.setItem('todo_gradient', String(isGradientEnabled));
  }, [isGradientEnabled]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [tasksData, projectsData, tagsData, suggestionsData] = await Promise.all([
        taskService.getAll(),
        taskService.getProjects(),
        taskService.getTags(),
        taskService.getSuggestions()
      ]);

      // Sort by completed (bottom), then by order (ascending)
      const sortedTasks = tasksData.sort((a, b) => {
        if (a.completed === b.completed) {
          const orderA = a.order || 0;
          const orderB = b.order || 0;
          return orderA - orderB;
        }
        return a.completed ? 1 : -1;
      });
      
      setTasks(sortedTasks);
      setProjects(projectsData);
      setTags(tagsData);
      setSuggestions(suggestionsData);
    } catch (error) {
      console.error("Failed to fetch data", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // --- View Handling ---
  
  // Ensure we are in a valid view if a module is disabled
  useEffect(() => {
    if (!isProjectsEnabled && activeView === 'projects') {
      if (isTagsEnabled) setActiveView('tags');
      else if (isScheduleEnabled) setActiveView('schedule');
      else if (isDeadlineEnabled) setActiveView('deadline');
      else if (isSuggestEnabled) setActiveView('suggest');
    } else if (!isTagsEnabled && activeView === 'tags') {
      if (isProjectsEnabled) setActiveView('projects');
      else if (isScheduleEnabled) setActiveView('schedule');
      else if (isDeadlineEnabled) setActiveView('deadline');
      else if (isSuggestEnabled) setActiveView('suggest');
      else setActiveView('projects');
    } else if (!isScheduleEnabled && activeView === 'schedule') {
      if (isProjectsEnabled) setActiveView('projects');
      else if (isTagsEnabled) setActiveView('tags');
      else if (isDeadlineEnabled) setActiveView('deadline');
      else if (isSuggestEnabled) setActiveView('suggest');
      else setActiveView('projects');
    } else if (!isDeadlineEnabled && activeView === 'deadline') {
        if (isProjectsEnabled) setActiveView('projects');
        else if (isTagsEnabled) setActiveView('tags');
        else if (isScheduleEnabled) setActiveView('schedule');
        else if (isSuggestEnabled) setActiveView('suggest');
        else setActiveView('projects');
    } else if (!isSuggestEnabled && activeView === 'suggest') {
        if (isProjectsEnabled) setActiveView('projects');
        else if (isTagsEnabled) setActiveView('tags');
        else if (isScheduleEnabled) setActiveView('schedule');
        else if (isDeadlineEnabled) setActiveView('deadline');
        else setActiveView('projects');
    }
  }, [isProjectsEnabled, isTagsEnabled, isScheduleEnabled, isSuggestEnabled, isDeadlineEnabled, activeView]);

  // --- Tag Handlers ---

  const handleToggleTagsModule = (enabled: boolean) => {
    setIsTagsEnabled(enabled);
    localStorage.setItem('todo_module_tags', String(enabled));
    if (enabled && !isProjectsEnabled) {
      setActiveView('tags');
      setIsSidebarOpen(true);
    }
  };

  const handleCreateTag = async (name: string): Promise<Tag> => {
    try {
      const newTag = await taskService.createTag(name);
      // Only add if not exists
      setTags(prev => {
        if (prev.find(t => t.id === newTag.id)) return prev;
        return [...prev, newTag];
      });
      return newTag;
    } catch (error) {
      console.error("Failed to create tag", error);
      throw error;
    }
  };

  const handleToggleTaskTag = async (taskId: string, tagId: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    const currentTags = task.tagIds || [];
    const newTags = currentTags.includes(tagId)
      ? currentTags.filter(id => id !== tagId)
      : [...currentTags, tagId];

    // Optimistic Update
    setTasks(prev => prev.map(t => 
      t.id === taskId ? { ...t, tagIds: newTags } : t
    ));

    try {
      await taskService.update(taskId, { tagIds: newTags });
    } catch (error) {
      console.error("Failed to update task tags", error);
      fetchData();
    }
  };

  const handleAddTagToTask = async (taskId: string, tagId: string) => {
     const task = tasks.find(t => t.id === taskId);
     if (!task) return;
     
     const currentTags = task.tagIds || [];
     if (currentTags.includes(tagId)) return; // Already has tag

     const newTags = [...currentTags, tagId];
     
     setTasks(prev => prev.map(t => 
      t.id === taskId ? { ...t, tagIds: newTags } : t
    ));

    try {
      await taskService.update(taskId, { tagIds: newTags });
    } catch (error) {
      console.error("Failed to add tag to task", error);
    }
  };

  const handleToggleProjectTag = async (projectId: string, tagId: string) => {
    const project = projects.find(p => p.id === projectId);
    if (!project) return;

    const currentTags = project.tagIds || [];
    const newTags = currentTags.includes(tagId)
      ? currentTags.filter(id => id !== tagId)
      : [...currentTags, tagId];

    // Optimistic Update
    setProjects(prev => prev.map(p => 
      p.id === projectId ? { ...p, tagIds: newTags } : p
    ));

    try {
      await taskService.updateProject(projectId, { tagIds: newTags });
    } catch (error) {
      console.error("Failed to update project tags", error);
      fetchData();
    }
  };

  // --- Schedule Handlers ---

  const handleToggleScheduleModule = (enabled: boolean) => {
      setIsScheduleEnabled(enabled);
      localStorage.setItem('todo_module_schedule', String(enabled));
      if (enabled && !isProjectsEnabled && !isTagsEnabled) {
          setActiveView('schedule');
          setIsSidebarOpen(true);
      }
  };

  const handleUpdateTaskDate = async (taskId: string, date: number | undefined) => {
      setTasks(prev => prev.map(t => 
          t.id === taskId ? { ...t, dueDate: date } : t
      ));
      try {
          await taskService.update(taskId, { dueDate: date });
      } catch (error) {
          console.error("Failed to update task date", error);
          fetchData();
      }
  };

  // --- Deadline Handlers ---

  const handleToggleDeadlineModule = (enabled: boolean) => {
      setIsDeadlineEnabled(enabled);
      localStorage.setItem('todo_module_deadline', String(enabled));
      if (enabled && !isProjectsEnabled && !isTagsEnabled && !isScheduleEnabled) {
          setActiveView('deadline');
          setIsSidebarOpen(true);
      }
  };

  const handleUpdateTaskDeadline = async (taskId: string, date: number | undefined) => {
      setTasks(prev => prev.map(t => 
          t.id === taskId ? { ...t, deadline: date } : t
      ));
      try {
          await taskService.update(taskId, { deadline: date });
      } catch (error) {
          console.error("Failed to update task deadline", error);
          fetchData();
      }
  };

  // --- Suggestion Handlers ---

  const handleToggleSuggestModule = (enabled: boolean) => {
    setIsSuggestEnabled(enabled);
    localStorage.setItem('todo_module_suggest', String(enabled));
    if (enabled && !isProjectsEnabled && !isTagsEnabled && !isScheduleEnabled && !isDeadlineEnabled) {
        setActiveView('suggest');
        setIsSidebarOpen(true);
    }
  };

  const handleCreateSuggestion = async (title: string, frequency: SuggestionFrequency, frequencyValue: number) => {
    try {
      const newSuggestion = await taskService.createSuggestion(title, frequency, frequencyValue);
      setSuggestions(prev => [...prev, newSuggestion]);
    } catch (error) {
      console.error("Failed to create suggestion", error);
    }
  };

  const handleUpdateSuggestion = async (id: string, dto: UpdateSuggestionDTO) => {
      try {
          const updated = await taskService.updateSuggestion(id, dto);
          setSuggestions(prev => prev.map(s => s.id === id ? updated : s));
      } catch (error) {
          console.error("Failed to update suggestion", error);
      }
  };

  const handleDeleteSuggestion = async (id: string) => {
    try {
      await taskService.deleteSuggestion(id);
      setSuggestions(prev => prev.filter(s => s.id !== id));
    } catch (error) {
       console.error("Failed to delete suggestion", error);
    }
  };

  const handleAcceptSuggestion = async (item: DisplaySuggestion, targetDate: Date) => {
    // Determine the due date (end of target day)
    const dueDate = new Date(targetDate);
    dueDate.setHours(23, 59, 59, 999);
    const dueDateTimestamp = dueDate.getTime();
    const actionTimestamp = targetDate.getTime();

    if (item.type === 'recurring') {
       // RECURRING: Create new task and mark suggestion as acted
       const suggestion = item.sourceData as Suggestion;
       await handleAddTask(suggestion.title); 
       
       setSuggestions(prev => prev.map(s => 
          s.id === suggestion.id ? { ...s, lastActionDate: actionTimestamp } : s
        ));
        await taskService.updateSuggestionActionDate(suggestion.id, actionTimestamp);

    } else if (item.type === 'deadline') {
        // DEADLINE: Update existing task's Due Date to today/targetDate
        const task = item.sourceData as Task;
        await handleUpdateTaskDate(task.id, dueDateTimestamp);
    }
  };

  const handleDismissSuggestion = async (item: DisplaySuggestion, targetDate: Date) => {
     if (item.type === 'recurring') {
        // RECURRING: Mark as acted upon (dismissed)
        const suggestion = item.sourceData as Suggestion;
        const actionTimestamp = targetDate.getTime();
        setSuggestions(prev => prev.map(s => 
          s.id === suggestion.id ? { ...s, lastActionDate: actionTimestamp } : s
        ));
        await taskService.updateSuggestionActionDate(suggestion.id, actionTimestamp);
     } else if (item.type === 'deadline') {
        // DEADLINE: Do nothing (or hide locally)
     }
  };

  // --- Task Handlers ---

  const handleAddTask = async (title: string) => {
    try {
      // Determine initial properties based on active view
      const projectId = (activeView === 'projects' && isProjectsEnabled) ? activeProjectId : undefined;
      const initialTagIds = (activeView === 'tags' && isTagsEnabled && activeTagId) ? [activeTagId] : [];
      
      let dueDate: number | undefined = undefined;
      if (activeView === 'schedule' && isScheduleEnabled) {
          // If in schedule view, default due date to active date (end of day)
          const d = new Date(activeDate);
          d.setHours(23, 59, 59, 999);
          dueDate = d.getTime();
      }

      let deadline: number | undefined = undefined;
      // If we are in Deadline view and filter is a specific relative range, we could pre-fill it,
      // but "Today" or "Tomorrow" makes sense. "Overdue" doesn't.
      // For simplicity, let's leave deadline unset unless explicitly chosen, or if active filter is "Today"
      if (activeView === 'deadline' && isDeadlineEnabled && activeDeadlineFilter === 'today') {
           const d = new Date();
           d.setHours(23, 59, 59, 999);
           deadline = d.getTime();
      }

      const newTask = await taskService.create({ title, projectId, tagIds: initialTagIds, dueDate, deadline });
      setTasks(prev => [...prev, newTask]); 
    } catch (error) {
      console.error("Failed to add task", error);
    }
  };

  const handleToggleTask = async (id: string, currentStatus: boolean) => {
    setTasks(prev => {
      const updated = prev.map(t => 
        t.id === id ? { ...t, completed: !currentStatus } : t
      );
      return updated.sort((a, b) => {
         if (a.completed === b.completed) {
           return (a.order || 0) - (b.order || 0);
         }
         return a.completed ? 1 : -1;
      });
    });

    try {
      await taskService.update(id, { completed: !currentStatus });
    } catch (error) {
      console.error("Failed to update status", error);
      fetchData();
    }
  };

  const handleUpdateTask = async (id: string, newTitle: string) => {
    setTasks(prev => prev.map(t => 
      t.id === id ? { ...t, title: newTitle } : t
    ));

    try {
      await taskService.update(id, { title: newTitle });
    } catch (error) {
      console.error("Failed to update title", error);
      fetchData();
    }
  };

  const handleUpdateTaskDescription = async (id: string, newDescription: string) => {
    setTasks(prev => prev.map(t => 
      t.id === id ? { ...t, description: newDescription } : t
    ));

    try {
      await taskService.update(id, { description: newDescription });
    } catch (error) {
      console.error("Failed to update description", error);
      fetchData();
    }
  };

  const handleDeleteTask = async (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
    try {
      await taskService.delete(id);
    } catch (error) {
      console.error("Failed to delete task", error);
      fetchData();
    }
  };

  const handleMoveTaskToProject = async (taskId: string, targetProjectId: string | undefined) => {
    setTasks(prev => prev.map(t => 
      t.id === taskId ? { ...t, projectId: targetProjectId } : t
    ));
    try {
      await taskService.update(taskId, { projectId: targetProjectId });
    } catch (error) {
      console.error("Failed to move task", error);
      fetchData(); 
    }
  };

  const handleReorderTask = async (draggedTaskId: string, targetTaskId: string) => {
    // Determine which tasks are currently visible for sorting context
    const visibleTasksInOrder = tasks.filter(task => {
        if (activeView === 'projects' && isProjectsEnabled) {
          return task.projectId === activeProjectId;
        }
        if (activeView === 'tags' && isTagsEnabled && activeTagId) {
          return task.tagIds?.includes(activeTagId);
        }
        if (activeView === 'schedule' && isScheduleEnabled) {
            if (!task.dueDate) return false;
            const d1 = new Date(task.dueDate);
            const d2 = new Date(activeDate);
            return d1.getDate() === d2.getDate() && 
                   d1.getMonth() === d2.getMonth() && 
                   d1.getFullYear() === d2.getFullYear();
        }
        if (activeView === 'deadline' && isDeadlineEnabled) {
           // Basic check for deadline sorting
           if (activeDeadlineFilter === 'all') return !!task.deadline;
           if (activeDeadlineFilter === 'none') return !task.deadline;
           // ... (simplified logic for other filters just for sorting purposes)
           return true; 
        }
        return true; 
    });

    const draggedIndex = visibleTasksInOrder.findIndex(t => t.id === draggedTaskId);
    const targetIndex = visibleTasksInOrder.findIndex(t => t.id === targetTaskId);

    if (draggedIndex === -1 || targetIndex === -1 || draggedIndex === targetIndex) return;

    const newVisibleOrder = [...visibleTasksInOrder];
    const [movedTask] = newVisibleOrder.splice(draggedIndex, 1);
    newVisibleOrder.splice(targetIndex, 0, movedTask);

    const updates = newVisibleOrder.map((task, index) => ({
        id: task.id,
        order: (index + 1) * 100 
    }));

    setTasks(prev => {
        const updateMap = new Map(updates.map(u => [u.id, u.order]));
        return prev.map(t => {
            if (updateMap.has(t.id)) {
                return { ...t, order: updateMap.get(t.id)! };
            }
            return t;
        }).sort((a, b) => {
            if (a.completed === b.completed) {
                return (a.order || 0) - (b.order || 0);
            }
            return a.completed ? 1 : -1;
        });
    });

    try {
        await taskService.reorderTasks(updates);
    } catch (error) {
        console.error("Failed to reorder tasks", error);
    }
  };

  // --- Project Handlers ---

  const handleToggleProjectsModule = (enabled: boolean) => {
    setIsProjectsEnabled(enabled);
    localStorage.setItem('todo_module_projects', String(enabled));
    if (enabled) {
      setActiveView('projects');
      setIsSidebarOpen(true);
    } else {
      setActiveProjectId(undefined);
      // Fallback
      if (isTagsEnabled) setActiveView('tags');
      else if (isScheduleEnabled) setActiveView('schedule');
      else if (isDeadlineEnabled) setActiveView('deadline');
      else if (isSuggestEnabled) setActiveView('suggest');
    }
  };

  const handleCreateProject = async (name: string) => {
    try {
      const newProject = await taskService.createProject(name);
      setProjects(prev => [...prev, newProject]);
      setActiveProjectId(newProject.id); 
    } catch (e) {
      console.error("Failed to create project", e);
    }
  };

  const handleDeleteProject = async (id: string) => {
    try {
      await taskService.deleteProject(id);
      setProjects(prev => prev.filter(p => p.id !== id));
      if (activeProjectId === id) {
        setActiveProjectId(undefined);
      }
      fetchData(); 
    } catch (e) {
      console.error("Failed to delete project", e);
    }
  };

  const handleUpdateProjectDescription = async (description: string) => {
    if (!activeProjectId) return;
    setProjects(prev => prev.map(p => 
      p.id === activeProjectId ? { ...p, description } : p
    ));
    try {
      await taskService.updateProject(activeProjectId, { description });
    } catch (e) {
      console.error("Failed to update project description", e);
    }
  };

  // --- Rendering Helpers ---

  // Determine what sidebar to show
  const showSidebar = (isProjectsEnabled || isTagsEnabled || isScheduleEnabled || isSuggestEnabled || isDeadlineEnabled) && isSidebarOpen;

  // Filter Tasks based on current View
  const visibleTasks = tasks.filter(task => {
    if (activeView === 'projects') {
      // Even if projects module is disabled, if activeView is 'projects', it means Inbox/Default
      return task.projectId === activeProjectId; 
    }
    if (activeView === 'tags' && isTagsEnabled) {
      if (!activeTagId) return true;
      return task.tagIds?.includes(activeTagId);
    }
    if (activeView === 'schedule' && isScheduleEnabled) {
        if (!task.dueDate) return false;
        const d1 = new Date(task.dueDate);
        const d2 = new Date(activeDate);
        return d1.getDate() === d2.getDate() && 
               d1.getMonth() === d2.getMonth() && 
               d1.getFullYear() === d2.getFullYear();
    }
    if (activeView === 'deadline' && isDeadlineEnabled) {
      if (!task.deadline && activeDeadlineFilter !== 'none') return false;
      if (activeDeadlineFilter === 'none') return !task.deadline;
      if (activeDeadlineFilter === 'all') return !!task.deadline;

      const d = new Date(task.deadline!);
      // Reset hours to compare dates strictly
      const deadlineDate = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
      const today = new Date();
      const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
      const tomorrowStart = todayStart + 86400000;
      const nextWeekStart = todayStart + 86400000 * 7;

      if (activeDeadlineFilter === 'overdue') return deadlineDate < todayStart && !task.completed;
      if (activeDeadlineFilter === 'today') return deadlineDate >= todayStart && deadlineDate < tomorrowStart;
      if (activeDeadlineFilter === 'tomorrow') return deadlineDate >= tomorrowStart && deadlineDate < tomorrowStart + 86400000;
      if (activeDeadlineFilter === 'week') return deadlineDate >= tomorrowStart + 86400000 && deadlineDate < nextWeekStart;
      if (activeDeadlineFilter === 'later') return deadlineDate >= nextWeekStart;

      return true;
    }
    
    // Suggest view - Default to showing something useful or nothing (since it's a management view)
    if (activeView === 'suggest') return true;
    
    // Fallback
    return true;
  });

  // Calculate Active Suggestions for Today
  const suggestionTargetDate = (activeView === 'schedule' && isScheduleEnabled) ? activeDate : new Date();

  const getActiveSuggestions = (targetDate: Date): DisplaySuggestion[] => {
    const results: DisplaySuggestion[] = [];

    // 1. RECURRING SUGGESTIONS
    if (isSuggestEnabled) {
        const dayOfWeek = targetDate.getDay(); // 0-6
        const dateOfMonth = targetDate.getDate(); // 1-31
        
        const activeRecurring = suggestions.filter(s => {
            // Check if already acted upon on THIS target date
            if (s.lastActionDate) {
                const lastAction = new Date(s.lastActionDate);
                if (
                    lastAction.getDate() === targetDate.getDate() &&
                    lastAction.getMonth() === targetDate.getMonth() &&
                    lastAction.getFullYear() === targetDate.getFullYear()
                ) {
                    return false;
                }
            }
            // Check Frequency Match
            if (s.frequency === 'daily') return true;
            if (s.frequency === 'weekly') return s.frequencyValue === dayOfWeek;
            if (s.frequency === 'monthly') return s.frequencyValue === dateOfMonth;
            if (!s.frequency && (s as any).dayOfWeek !== undefined) return (s as any).dayOfWeek === dayOfWeek;
            return false;
        });

        activeRecurring.forEach(s => {
            results.push({
                id: s.id,
                title: s.title,
                type: 'recurring',
                sourceData: s
            });
        });
    }

    // 2. DEADLINE SUGGESTIONS
    if (isDeadlineEnabled) {
        const deadlineTasks = tasks.filter(t => {
            // Must have a deadline
            if (!t.deadline || t.completed) return false;
            
            // Deadline must match targetDate (Check Year/Month/Day)
            const d = new Date(t.deadline);
            const isSameDay = d.getDate() === targetDate.getDate() &&
                              d.getMonth() === targetDate.getMonth() &&
                              d.getFullYear() === targetDate.getFullYear();
            
            // Must NOT already have a Schedule/DueDate set for this day
            const isScheduledForToday = t.dueDate && 
                                        new Date(t.dueDate).getDate() === targetDate.getDate() &&
                                        new Date(t.dueDate).getMonth() === targetDate.getMonth() &&
                                        new Date(t.dueDate).getFullYear() === targetDate.getFullYear();

            return isSameDay && !isScheduledForToday;
        });

        deadlineTasks.forEach(t => {
            results.push({
                id: t.id,
                title: t.title,
                type: 'deadline',
                sourceData: t
            });
        });
    }

    return results;
  };

  const activeSuggestions = getActiveSuggestions(suggestionTargetDate);
  const isTargetDateToday = suggestionTargetDate.getDate() === new Date().getDate() && 
                            suggestionTargetDate.getMonth() === new Date().getMonth() && 
                            suggestionTargetDate.getFullYear() === new Date().getFullYear();


  // Determine Header Info
  let headerTitle = 'タスク';
  let showProjectDescription = false;
  let currentProject: Project | undefined;

  if (activeView === 'projects') {
    currentProject = projects.find(p => p.id === activeProjectId);
    headerTitle = currentProject ? currentProject.name : 'インボックス';
    showProjectDescription = true;
  } else if (activeView === 'tags') {
    const currentTag = tags.find(t => t.id === activeTagId);
    headerTitle = currentTag ? `#${currentTag.name}` : 'すべてのタグ';
    showProjectDescription = false;
  } else if (activeView === 'schedule') {
      const isToday = activeDate.getDate() === new Date().getDate() && 
                      activeDate.getMonth() === new Date().getMonth() && 
                      activeDate.getFullYear() === new Date().getFullYear();
      headerTitle = isToday ? '今日' : activeDate.toLocaleDateString('ja-JP', { weekday: 'long', month: 'long', day: 'numeric' });
      showProjectDescription = false;
  } else if (activeView === 'deadline') {
      const map = {
          'all': 'すべての締切',
          'overdue': '期限切れ',
          'today': '今日が締切',
          'tomorrow': '明日が締切',
          'week': '今週が締切',
          'later': '来週以降が締切',
          'none': '締切なし'
      };
      headerTitle = map[activeDeadlineFilter];
      showProjectDescription = false;
  } else if (activeView === 'suggest') {
    headerTitle = 'インボックス'; // Default to Inbox when managing suggestions
  }
  
  // Resolve Tags for active Project header
  const activeProjectTags = currentProject && currentProject.tagIds
    ? currentProject.tagIds.map(id => tags.find(t => t.id === id)).filter((t): t is Tag => !!t)
    : [];

  return (
    <div className="h-screen w-full bg-white text-black flex overflow-hidden relative">
      
      {/* 1. Module Navigation Rail (Only if multiple modules enabled) */}
      <ModuleNavigation 
        activeView={activeView}
        onViewChange={(view) => {
          setActiveView(view);
          setIsSidebarOpen(true);
        }}
        isProjectsEnabled={isProjectsEnabled}
        isTagsEnabled={isTagsEnabled}
        isScheduleEnabled={isScheduleEnabled}
        isSuggestEnabled={isSuggestEnabled}
        isDeadlineEnabled={isDeadlineEnabled}
        isGradientEnabled={isGradientEnabled}
      />

      {/* 2. Sidebar (Project or Tag or Schedule List) */}
      {activeView === 'projects' && isProjectsEnabled && (
        <ProjectList 
          isOpen={showSidebar}
          projects={projects}
          activeProjectId={activeProjectId}
          onSelectProject={setActiveProjectId}
          onCreateProject={handleCreateProject}
          onDeleteProject={handleDeleteProject}
          onMoveTask={handleMoveTaskToProject}
          isGradientEnabled={isGradientEnabled}
        />
      )}

      {activeView === 'tags' && isTagsEnabled && (
        <TagList 
          isOpen={showSidebar}
          tags={tags}
          tasks={tasks}
          activeTagId={activeTagId}
          onSelectTag={setActiveTagId}
          onCreateTag={handleCreateTag}
          onDropTaskOnTag={handleAddTagToTask}
          isGradientEnabled={isGradientEnabled}
        />
      )}

      {activeView === 'schedule' && isScheduleEnabled && (
          <ScheduleList 
            isOpen={showSidebar}
            tasks={tasks}
            activeDate={activeDate}
            onSelectDate={setActiveDate}
            isGradientEnabled={isGradientEnabled}
          />
      )}

      {activeView === 'deadline' && isDeadlineEnabled && (
        <DeadlineList 
            isOpen={showSidebar}
            tasks={tasks}
            activeFilter={activeDeadlineFilter}
            onSelectFilter={setActiveDeadlineFilter}
            isGradientEnabled={isGradientEnabled}
        />
      )}

      {activeView === 'suggest' && isSuggestEnabled && (
        <SuggestionList 
          isOpen={showSidebar}
          suggestions={suggestions}
          onCreateSuggestion={handleCreateSuggestion}
          onUpdateSuggestion={handleUpdateSuggestion}
          onDeleteSuggestion={handleDeleteSuggestion}
          isGradientEnabled={isGradientEnabled}
        />
      )}

      {/* 3. CENTER: Main Area */}
      <main className="flex-1 flex flex-col relative overflow-hidden transition-all duration-300 border-r border-transparent z-10">
        
        {/* Gradient Overlay for Main Area */}
        {isGradientEnabled && (
           <div className="absolute inset-0 bg-gradient-to-b from-primary to-transparent opacity-5 pointer-events-none z-0"></div>
        )}

        {/* Toggle Sidebar Button */}
        {(isProjectsEnabled || isTagsEnabled || isScheduleEnabled || isSuggestEnabled || isDeadlineEnabled) && (
          <div className="absolute top-0 left-0 p-6 sm:p-8 z-20">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className={`text-gray-300 hover:text-primary transition-colors p-2 ${!isSidebarOpen ? 'opacity-100' : 'opacity-50 hover:opacity-100'}`}
              aria-label="Toggle Sidebar"
            >
              <SidebarIcon className="w-6 h-6" />
            </button>
          </div>
        )}

        {/* Settings Toggle Button */}
        <div className="absolute top-0 right-0 p-6 sm:p-8 z-20">
          {!isSettingsOpen && (
            <button 
              onClick={() => setIsSettingsOpen(true)}
              className="text-gray-300 hover:text-primary transition-colors p-2" 
              aria-label="Settings"
            >
              <SettingsIcon className="w-6 h-6" />
            </button>
          )}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto w-full relative z-10">
          <div className="w-full max-w-2xl mx-auto px-8 py-16 sm:py-24">
            
            {/* Header */}
            <header className="mb-4">
              <div className="flex items-center gap-4 mb-2">
                <h1 className="text-4xl font-bold tracking-tight text-gray-900 transition-all">
                  {headerTitle}
                </h1>
                
                {/* Project Tags (Only in Project View) */}
                {activeView === 'projects' && isTagsEnabled && currentProject && (
                  <div className="flex items-center gap-2 mt-2">
                    {activeProjectTags.map(tag => (
                      <span key={tag.id} className="text-sm text-gray-400">#{tag.name}</span>
                    ))}
                     <TagPicker 
                      availableTags={tags}
                      selectedTagIds={currentProject.tagIds || []}
                      onToggleTag={(tagId) => handleToggleProjectTag(currentProject.id, tagId)}
                      onCreateTag={async (name) => {
                        const newTag = await handleCreateTag(name);
                        handleToggleProjectTag(currentProject.id, newTag.id);
                      }}
                    />
                  </div>
                )}
              </div>
              <div className="h-1 w-12 bg-primary mb-8"></div>
            </header>

            {/* Project Description (Only in Project View) */}
            {showProjectDescription && currentProject && (
              <ProjectDescription 
                description={currentProject.description} 
                onUpdate={handleUpdateProjectDescription} 
              />
            )}

            {/* SUGGESTION BANNER */}
            {activeSuggestions.length > 0 && (
              <div className="mb-8 border border-dashed border-gray-300 rounded p-4 bg-gray-50/50">
                <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <LightbulbIcon className="w-4 h-4" />
                  {isTargetDateToday ? '今日の提案' : `${suggestionTargetDate.getDate()}日の提案`}
                </h3>
                <div className="space-y-2">
                  {activeSuggestions.map(item => (
                    <div key={`${item.type}-${item.id}`} className="flex items-center justify-between bg-white border border-gray-100 p-2 rounded-sm shadow-sm">
                      <div className="flex items-center gap-2">
                         {item.type === 'deadline' && <FlagIcon className="w-3 h-3 text-red-500" />}
                         <span className="font-medium text-sm text-gray-700">{item.title}</span>
                         {item.type === 'deadline' && <span className="text-xs text-gray-400"> (締切)</span>}
                      </div>
                      
                      <div className="flex items-center gap-2">
                         <button 
                            onClick={() => handleDismissSuggestion(item, suggestionTargetDate)}
                            className="p-1 text-gray-300 hover:text-gray-500 hover:bg-gray-100 rounded"
                            title={item.type === 'deadline' ? '無視する' : '今日はやらない'}
                         >
                            <XIcon className="w-4 h-4" />
                         </button>
                         <button 
                            onClick={() => handleAcceptSuggestion(item, suggestionTargetDate)}
                            className="p-1 text-primary hover:bg-primary hover:text-white rounded transition-colors"
                            title={item.type === 'deadline' ? 'この日の予定にする' : 'タスクに追加'}
                         >
                            <CheckIcon className="w-4 h-4" />
                         </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* List */}
            <div className="space-y-0">
              {isLoading && tasks.length === 0 ? (
                <div className="text-gray-300 italic py-4">読み込み中...</div>
              ) : (
                <>
                  {visibleTasks.map(task => (
                    <TaskItem 
                      key={task.id} 
                      task={task} 
                      onToggle={handleToggleTask}
                      onDelete={handleDeleteTask}
                      onUpdate={handleUpdateTask}
                      onUpdateDescription={handleUpdateTaskDescription}
                      onDropTask={handleReorderTask}
                      isTagsEnabled={isTagsEnabled}
                      availableTags={tags}
                      onToggleTag={handleToggleTaskTag}
                      onCreateTag={handleCreateTag}
                      isScheduleEnabled={isScheduleEnabled}
                      onUpdateDate={handleUpdateTaskDate}
                      isDeadlineEnabled={isDeadlineEnabled}
                      onUpdateDeadline={handleUpdateTaskDeadline}
                    />
                  ))}
                  
                  {visibleTasks.length === 0 && (
                     <div className="text-gray-300 py-6 text-lg font-light">
                        {activeView === 'projects' && !currentProject ? 'インボックスにタスクはありません。' : 
                         activeView === 'tags' && activeTagId ? 'このタグが付いたタスクはありません。' : 
                         activeView === 'schedule' ? 'この日のタスクはありません。' :
                         activeView === 'suggest' ? 'サイドバーで毎週の提案を管理できます。' :
                         activeView === 'deadline' ? '該当する締切のタスクはありません。' :
                         'タスクは見つかりませんでした。'}
                     </div>
                  )}
                </>
              )}
              
              <AddTaskForm onAdd={handleAddTask} isLoading={isLoading} />
            </div>
          </div>
        </div>
      </main>

      {/* RIGHT: Settings Panel */}
      <SettingsPanel 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)}
        isProjectsEnabled={isProjectsEnabled}
        onToggleProjects={handleToggleProjectsModule}
        isTagsEnabled={isTagsEnabled}
        onToggleTags={handleToggleTagsModule}
        isScheduleEnabled={isScheduleEnabled}
        onToggleSchedule={handleToggleScheduleModule}
        isSuggestEnabled={isSuggestEnabled}
        onToggleSuggest={handleToggleSuggestModule}
        isDeadlineEnabled={isDeadlineEnabled}
        onToggleDeadline={handleToggleDeadlineModule}
        currentTheme={currentTheme}
        onThemeChange={setCurrentTheme}
        isGradientEnabled={isGradientEnabled}
        onToggleGradient={setIsGradientEnabled}
      />

    </div>
  );
};

export default App;
