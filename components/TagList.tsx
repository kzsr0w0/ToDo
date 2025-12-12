
import React, { useState } from 'react';
import { Tag, Task } from '../types';
import { TagIcon, PlusIcon } from './Icons';

interface TagListProps {
  tags: Tag[];
  tasks: Task[];
  activeTagId: string | undefined;
  onSelectTag: (id: string | undefined) => void;
  onCreateTag: (name: string) => void;
  onDropTaskOnTag: (taskId: string, tagId: string) => void;
  isOpen: boolean;
  isGradientEnabled?: boolean;
}

export const TagList: React.FC<TagListProps> = ({
  tags,
  tasks,
  activeTagId,
  onSelectTag,
  onCreateTag,
  onDropTaskOnTag,
  isOpen,
  isGradientEnabled
}) => {
  const [isCreating, setIsCreating] = useState(false);
  const [newTagName, setNewTagName] = useState('');
  const [dragTargetId, setDragTargetId] = useState<string | null>(null);

  const handleCreate = () => {
    if (newTagName.trim()) {
      onCreateTag(newTagName.trim());
      setNewTagName('');
      setIsCreating(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleCreate();
    if (e.key === 'Escape') {
      setIsCreating(false);
      setNewTagName('');
    }
  };

  const handleDragOver = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    if (dragTargetId !== targetId) {
      setDragTargetId(targetId);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragTargetId(null);
  };

  const handleDrop = (e: React.DragEvent, tagId: string) => {
    e.preventDefault();
    setDragTargetId(null);
    const taskId = e.dataTransfer.getData("taskId");
    if (taskId) {
      onDropTaskOnTag(taskId, tagId);
    }
  };

  return (
    <div 
      className={`
        flex-shrink-0 bg-gray-50 border-r border-gray-100 transition-all duration-300 ease-in-out flex flex-col relative
        ${isOpen ? 'w-full sm:w-64 opacity-100' : 'w-0 opacity-0 overflow-hidden'}
      `}
    >
      {isGradientEnabled && (
         <div className="absolute inset-0 bg-gradient-to-b from-primary to-transparent opacity-5 pointer-events-none z-0"></div>
      )}
      <div className="p-6 relative z-10">
        <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-6">タグ</h2>

        <div className="space-y-4 mb-6">
          {tags.length === 0 && !isCreating && (
             <p className="text-sm text-gray-400 italic px-3">タグはまだ作成されていません。</p>
          )}

          {tags.map(tag => {
            // Find incomplete tasks associated with this tag
            const assignedTasks = tasks.filter(t => t.tagIds?.includes(tag.id) && !t.completed);

            return (
              <div key={tag.id}>
                <div 
                  onDragOver={(e) => handleDragOver(e, tag.id)}
                  onDragLeave={handleDragLeave}
                  onDrop={(e) => handleDrop(e, tag.id)}
                  className={`group flex items-center justify-between py-2 px-3 rounded transition-colors ${
                    dragTargetId === tag.id ? 'bg-primary text-white' :
                    activeTagId === tag.id ? 'bg-white shadow-sm text-primary' : 'text-gray-500 hover:text-primary hover:bg-gray-100'
                  }`}
                >
                  <button 
                    onClick={() => onSelectTag(tag.id)}
                    className="flex items-center flex-1 min-w-0"
                  >
                    <TagIcon className={`w-4 h-4 mr-3 flex-shrink-0 ${dragTargetId === tag.id ? 'opacity-100' : 'opacity-70'}`} />
                    <span className="truncate font-medium">{tag.name}</span>
                  </button>
                </div>
                
                {/* Task List under the Tag */}
                {assignedTasks.length > 0 && (
                  <div className="mt-1 ml-4 border-l border-gray-200 pl-4 space-y-1">
                     {assignedTasks.map(task => (
                       <div key={task.id} className="text-xs text-gray-400 py-0.5 truncate select-none">
                         {task.title}
                       </div>
                     ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Create Tag Input */}
        {isCreating ? (
          <div className="px-3">
             <input
              autoFocus
              type="text"
              value={newTagName}
              onChange={(e) => setNewTagName(e.target.value)}
              onBlur={() => {
                 if (newTagName.trim()) handleCreate();
                 else setIsCreating(false);
              }}
              onKeyDown={handleKeyDown}
              placeholder="タグ名"
              className="w-full bg-transparent border-b border-gray-300 outline-none pb-1 text-sm placeholder-gray-400"
            />
          </div>
        ) : (
          <button 
            onClick={() => setIsCreating(true)}
            className="flex items-center text-gray-400 hover:text-primary transition-colors py-2 px-3 text-sm"
          >
            <PlusIcon className="w-4 h-4 mr-3" />
            新規タグ
          </button>
        )}
      </div>
    </div>
  );
};
