import React, { useState, useRef, useEffect } from 'react';
import { PlusIcon } from './Icons';

interface AddTaskFormProps {
  onAdd: (title: string) => Promise<void>;
  isLoading: boolean;
}

export const AddTaskForm: React.FC<AddTaskFormProps> = ({ onAdd, isLoading }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [title, setTitle] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isExpanded && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isExpanded]);

  const handleSubmit = async () => {
    if (title.trim()) {
      await onAdd(title.trim());
      setTitle('');
      // Keep input open to add multiple items rapidly
      if (inputRef.current) inputRef.current.focus(); 
    } else {
      setIsExpanded(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSubmit();
    }
    if (e.key === 'Escape') {
      setTitle('');
      setIsExpanded(false);
    }
  };

  if (isExpanded) {
    return (
      <div className="flex items-center py-3 border-b border-gray-200 animate-in fade-in duration-200">
        <div className="w-6 h-6 mr-3 border border-dashed border-gray-300 rounded-sm flex-shrink-0"></div>
        <input
          ref={inputRef}
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onBlur={() => {
            if (!title.trim()) setIsExpanded(false);
            else handleSubmit(); 
          }}
          onKeyDown={handleKeyDown}
          placeholder="タスクを入力..."
          className="flex-1 bg-transparent border-none outline-none text-gray-800 placeholder:text-gray-300 text-lg"
          disabled={isLoading}
        />
      </div>
    );
  }

  return (
    <button 
      onClick={() => setIsExpanded(true)}
      className="w-full flex items-center py-3 border-b border-transparent hover:border-gray-100 text-gray-300 hover:text-gray-500 transition-colors group text-left"
    >
      <PlusIcon className="w-5 h-5 mr-4 opacity-50 group-hover:opacity-100" />
      <span className="text-lg">新しいタスク</span>
    </button>
  );
};