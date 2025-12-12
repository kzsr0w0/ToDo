
import React, { useState, useRef, useEffect } from 'react';
import { Task, Tag } from '../types';
import { TrashIcon, NotesIcon, CalendarIcon, FlagIcon } from './Icons';
import { TagPicker } from './TagPicker';
import { DatePicker } from './DatePicker';

interface TaskItemProps {
  task: Task;
  onToggle: (id: string, currentStatus: boolean) => void;
  onDelete: (id: string) => void;
  onUpdate: (id: string, newTitle: string) => void;
  onUpdateDescription: (id: string, newDescription: string) => void;
  onDropTask: (draggedTaskId: string, targetTaskId: string) => void;
  // Tag props
  isTagsEnabled: boolean;
  availableTags: Tag[];
  onToggleTag: (taskId: string, tagId: string) => void;
  onCreateTag: (tagName: string) => Promise<Tag>;
  // Schedule props
  isScheduleEnabled: boolean;
  onUpdateDate: (taskId: string, date: number | undefined) => void;
  // Deadline props
  isDeadlineEnabled: boolean;
  onUpdateDeadline: (taskId: string, date: number | undefined) => void;
}

export const TaskItem: React.FC<TaskItemProps> = ({ 
  task, 
  onToggle, 
  onDelete, 
  onUpdate, 
  onUpdateDescription,
  onDropTask,
  isTagsEnabled,
  availableTags,
  onToggleTag,
  onCreateTag,
  isScheduleEnabled,
  onUpdateDate,
  isDeadlineEnabled,
  onUpdateDeadline
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  
  // Description State
  const [isDescriptionOpen, setIsDescriptionOpen] = useState(!!task.description);
  const [description, setDescription] = useState(task.description || '');
  const descriptionRef = useRef<HTMLTextAreaElement>(null);

  const [isDragOver, setIsDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isEditing]);

  // Handle Description Auto-resize
  useEffect(() => {
    if (isDescriptionOpen && descriptionRef.current) {
      descriptionRef.current.style.height = 'auto';
      descriptionRef.current.style.height = descriptionRef.current.scrollHeight + 'px';
    }
  }, [description, isDescriptionOpen]);

  // Update local state when task prop changes
  useEffect(() => {
    setDescription(task.description || '');
    if (task.description && !isDescriptionOpen) {
        setIsDescriptionOpen(true);
    }
  }, [task.description]);


  const handleSave = () => {
    if (editTitle.trim() && editTitle !== task.title) {
      onUpdate(task.id, editTitle.trim());
    } else {
      setEditTitle(task.title);
    }
    setIsEditing(false);
  };

  const handleSaveDescription = () => {
    if (description !== task.description) {
        onUpdateDescription(task.id, description);
    }
    if (!description.trim()) {
        setIsDescriptionOpen(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSave();
    if (e.key === 'Escape') {
      setEditTitle(task.title);
      setIsEditing(false);
    }
  };

  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData("taskId", task.id);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault(); 
    if (!isDragOver) setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const draggedTaskId = e.dataTransfer.getData("taskId");
    
    if (draggedTaskId && draggedTaskId !== task.id) {
      onDropTask(draggedTaskId, task.id);
    }
  };

  // Resolve Tag Objects
  const taskTags = (task.tagIds || [])
    .map(id => availableTags.find(t => t.id === id))
    .filter((t): t is Tag => !!t);

  // Format Date Logic
  const formatDate = (timestamp: number, isDeadline: boolean = false) => {
      const date = new Date(timestamp);
      const now = new Date();
      // Reset hours to compare dates only
      const compareDate = new Date(date);
      compareDate.setHours(0,0,0,0);
      const compareNow = new Date(now);
      compareNow.setHours(0,0,0,0);

      const isPast = compareDate.getTime() < compareNow.getTime() && !task.completed;
      
      const isToday = compareDate.getTime() === compareNow.getTime();
      const tomorrow = new Date(compareNow);
      tomorrow.setDate(tomorrow.getDate() + 1);
      const isTomorrow = compareDate.getTime() === tomorrow.getTime();

      let text = date.toLocaleDateString('ja-JP', { month: 'short', day: 'numeric' });
      if (isToday) text = "今日";
      if (isTomorrow) text = "明日";

      const colorClass = isDeadline 
        ? (isPast ? 'text-red-600 font-bold' : 'text-gray-500')
        : (isPast ? 'text-red-400' : 'text-gray-400');

      return (
          <span className={`text-xs font-medium flex items-center gap-1 ${colorClass}`}>
              {isDeadline && <FlagIcon className="w-3 h-3" />}
              {!isDeadline && <CalendarIcon className="w-3 h-3" />}
              {text}
          </span>
      );
  };

  return (
    <div 
      draggable={!isEditing}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`
        group flex flex-col py-3 border-b transition-all cursor-move
        ${isDragOver ? 'border-primary bg-gray-50' : 'border-gray-200 hover:bg-gray-50'}
      `}
    >
      <div className="flex items-start">
        {/* Checkbox */}
        <button
            onClick={() => onToggle(task.id, task.completed)}
            className={`flex-shrink-0 w-5 h-5 mr-4 mt-1 border transition-all ${
            task.completed 
                ? 'bg-primary border-primary' 
                : 'bg-transparent border-gray-300 hover:border-primary'
            }`}
            aria-label={task.completed ? "未完了に戻す" : "完了にする"}
        >
            {task.completed && (
            <svg className="w-full h-full text-white p-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="square" strokeLinejoin="miter">
                <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
            )}
        </button>

        {/* Content */}
        <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                {isEditing ? (
                    <input
                        ref={inputRef}
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        onBlur={handleSave}
                        onKeyDown={handleKeyDown}
                        className="w-full bg-transparent border-none outline-none p-0 text-lg text-gray-900"
                    />
                ) : (
                <>
                    <span 
                        className={`block truncate text-lg transition-opacity cursor-text ${
                            task.completed ? 'text-gray-300 line-through' : 'text-gray-900'
                        }`}
                        onClick={(e) => {
                            e.preventDefault(); 
                            setIsEditing(true);
                        }}
                    >
                        {task.title}
                    </span>
                    
                    {/* Tags Display */}
                    {isTagsEnabled && taskTags.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                            {taskTags.map(tag => (
                            <span key={tag.id} className="text-xs text-gray-400">#{tag.name}</span>
                            ))}
                        </div>
                    )}

                    {/* Schedule Display */}
                    {isScheduleEnabled && task.dueDate && (
                        <div className="flex items-center">
                            {formatDate(task.dueDate, false)}
                        </div>
                    )}

                    {/* Deadline Display */}
                    {isDeadlineEnabled && task.deadline && (
                        <div className="flex items-center">
                            {formatDate(task.deadline, true)}
                        </div>
                    )}
                </>
                )}
            </div>
            
            {/* Description Area */}
            {(isDescriptionOpen || task.description) && (
                <div className="mt-1 mr-2">
                     <textarea
                        ref={descriptionRef}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        onBlur={handleSaveDescription}
                        placeholder="メモを追加..."
                        className="w-full bg-transparent border-none outline-none resize-none text-sm text-gray-500 placeholder:text-gray-300 py-1"
                        rows={1}
                     />
                </div>
            )}
        </div>

        {/* Actions (Hover) */}
        <div className="opacity-0 group-hover:opacity-100 transition-opacity ml-2 flex items-start gap-1">
            
            <button 
                onClick={() => {
                    setIsDescriptionOpen(!isDescriptionOpen);
                }}
                className={`p-1 transition-colors ${isDescriptionOpen && description ? 'text-primary' : 'text-gray-300 hover:text-primary'}`}
                aria-label="メモ"
            >
                <NotesIcon className="w-4 h-4" />
            </button>

            {isScheduleEnabled && (
                <DatePicker 
                    dueDate={task.dueDate}
                    onSelectDate={(date) => onUpdateDate(task.id, date)}
                    icon={<CalendarIcon className="w-4 h-4" />}
                />
            )}

            {isDeadlineEnabled && (
                <DatePicker 
                    dueDate={task.deadline}
                    onSelectDate={(date) => onUpdateDeadline(task.id, date)}
                    icon={<FlagIcon className="w-4 h-4" />}
                />
            )}

            {isTagsEnabled && (
            <TagPicker 
                availableTags={availableTags}
                selectedTagIds={task.tagIds || []}
                onToggleTag={(tagId) => onToggleTag(task.id, tagId)}
                onCreateTag={async (name) => {
                const newTag = await onCreateTag(name);
                onToggleTag(task.id, newTag.id);
                }}
            />
            )}
            <button 
                onClick={() => onDelete(task.id)}
                className="p-1 text-gray-300 hover:text-primary transition-colors"
                aria-label="削除"
            >
                <TrashIcon className="w-4 h-4" />
            </button>
        </div>
      </div>
    </div>
  );
};