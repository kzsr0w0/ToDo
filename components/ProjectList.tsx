
import React, { useState } from 'react';
import { Project } from '../types';
import { PlusIcon, TrashIcon, FolderIcon } from './Icons';

interface ProjectListProps {
  projects: Project[];
  activeProjectId: string | undefined;
  onSelectProject: (id: string | undefined) => void;
  onCreateProject: (name: string) => void;
  onDeleteProject: (id: string) => void;
  onMoveTask: (taskId: string, targetProjectId: string | undefined) => void;
  isOpen: boolean;
  isGradientEnabled?: boolean;
}

export const ProjectList: React.FC<ProjectListProps> = ({ 
  projects, 
  activeProjectId, 
  onSelectProject, 
  onCreateProject, 
  onDeleteProject,
  onMoveTask,
  isOpen,
  isGradientEnabled
}) => {
  const [isCreating, setIsCreating] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [dragTargetId, setDragTargetId] = useState<string | 'inbox' | null>(null);

  const handleCreate = () => {
    if (newProjectName.trim()) {
      onCreateProject(newProjectName.trim());
      setNewProjectName('');
      setIsCreating(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleCreate();
    if (e.key === 'Escape') {
      setIsCreating(false);
      setNewProjectName('');
    }
  };

  // Drag and Drop Handlers
  const handleDragOver = (e: React.DragEvent, targetId: string | 'inbox') => {
    e.preventDefault(); // Necessary to allow dropping
    if (dragTargetId !== targetId) {
      setDragTargetId(targetId);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragTargetId(null);
  };

  const handleDrop = (e: React.DragEvent, targetId: string | undefined) => {
    e.preventDefault();
    setDragTargetId(null);
    const taskId = e.dataTransfer.getData("taskId");
    if (taskId) {
      onMoveTask(taskId, targetId);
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
        <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-6">プロジェクト</h2>
        
        {/* Inbox (Default) */}
        <button
          onClick={() => onSelectProject(undefined)}
          onDragOver={(e) => handleDragOver(e, 'inbox')}
          onDragLeave={handleDragLeave}
          onDrop={(e) => handleDrop(e, undefined)}
          className={`w-full flex items-center text-left py-2 px-3 mb-2 rounded transition-colors ${
            dragTargetId === 'inbox' ? 'bg-primary text-white' : 
            activeProjectId === undefined ? 'bg-white shadow-sm text-primary' : 'text-gray-500 hover:text-primary hover:bg-gray-100'
          }`}
        >
          <span className="w-5 mr-3 flex justify-center">
            <div className={`w-2 h-2 border rounded-full ${dragTargetId === 'inbox' ? 'border-white' : 'border-current'}`}></div>
          </span>
          <span className="font-medium">インボックス</span>
        </button>

        {/* Project List */}
        <div className="space-y-1 mb-6">
          {projects.map(project => (
            <div 
              key={project.id} 
              onDragOver={(e) => handleDragOver(e, project.id)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, project.id)}
              className={`group flex items-center justify-between py-2 px-3 rounded transition-colors ${
                dragTargetId === project.id ? 'bg-primary text-white' :
                activeProjectId === project.id ? 'bg-white shadow-sm text-primary' : 'text-gray-500 hover:text-primary hover:bg-gray-100'
              }`}
            >
              <button 
                onClick={() => onSelectProject(project.id)}
                className="flex items-center flex-1 min-w-0"
              >
                <FolderIcon className={`w-4 h-4 mr-3 flex-shrink-0 ${dragTargetId === project.id ? 'opacity-100' : 'opacity-70'}`} />
                <span className="truncate font-medium">{project.name}</span>
              </button>
              
              <button
                onClick={() => onDeleteProject(project.id)}
                className={`opacity-0 group-hover:opacity-100 p-1 transition-opacity ${dragTargetId === project.id ? 'text-white' : 'text-gray-300 hover:text-red-500'}`}
              >
                <TrashIcon className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>

        {/* Create Project Input */}
        {isCreating ? (
          <div className="px-3">
             <input
              autoFocus
              type="text"
              value={newProjectName}
              onChange={(e) => setNewProjectName(e.target.value)}
              onBlur={() => {
                 if (newProjectName.trim()) handleCreate();
                 else setIsCreating(false);
              }}
              onKeyDown={handleKeyDown}
              placeholder="プロジェクト名"
              className="w-full bg-transparent border-b border-gray-300 outline-none pb-1 text-sm placeholder-gray-400"
            />
          </div>
        ) : (
          <button 
            onClick={() => setIsCreating(true)}
            className="flex items-center text-gray-400 hover:text-primary transition-colors py-2 px-3 text-sm"
          >
            <PlusIcon className="w-4 h-4 mr-3" />
            新規プロジェクト
          </button>
        )}
      </div>
    </div>
  );
};
