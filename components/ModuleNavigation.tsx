
import React from 'react';
import { FolderIcon, TagIcon, CalendarIcon, LightbulbIcon, FlagIcon } from './Icons';

interface ModuleNavigationProps {
  activeView: 'projects' | 'tags' | 'schedule' | 'suggest' | 'deadline';
  onViewChange: (view: 'projects' | 'tags' | 'schedule' | 'suggest' | 'deadline') => void;
  isProjectsEnabled: boolean;
  isTagsEnabled: boolean;
  isScheduleEnabled: boolean;
  isSuggestEnabled: boolean;
  isDeadlineEnabled: boolean;
  isGradientEnabled?: boolean;
}

export const ModuleNavigation: React.FC<ModuleNavigationProps> = ({
  activeView,
  onViewChange,
  isProjectsEnabled,
  isTagsEnabled,
  isScheduleEnabled,
  isSuggestEnabled,
  isDeadlineEnabled,
  isGradientEnabled
}) => {
  const enabledCount = [isProjectsEnabled, isTagsEnabled, isScheduleEnabled, isSuggestEnabled, isDeadlineEnabled].filter(Boolean).length;
  if (enabledCount < 2) return null;

  return (
    <div className="w-12 md:w-16 bg-gray-100 border-r border-gray-200 flex flex-col items-center py-6 flex-shrink-0 z-20 relative">
      
      {isGradientEnabled && (
         <div className="absolute inset-0 bg-gradient-to-b from-primary to-transparent opacity-5 pointer-events-none z-0"></div>
      )}

      {/* Projects Button */}
      {isProjectsEnabled && (
        <button
          onClick={() => onViewChange('projects')}
          className={`p-3 rounded-lg mb-4 transition-all duration-200 group relative z-10 ${
            activeView === 'projects' ? 'bg-white shadow-sm text-primary' : 'text-gray-400 hover:text-gray-600'
          }`}
          title="プロジェクト"
        >
          <FolderIcon className="w-6 h-6" />
          {activeView === 'projects' && (
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-primary rounded-r-full -ml-3 md:-ml-5"></div>
          )}
        </button>
      )}

      {/* Tags Button */}
      {isTagsEnabled && (
        <button
          onClick={() => onViewChange('tags')}
          className={`p-3 rounded-lg mb-4 transition-all duration-200 group relative z-10 ${
            activeView === 'tags' ? 'bg-white shadow-sm text-primary' : 'text-gray-400 hover:text-gray-600'
          }`}
          title="タグ"
        >
          <TagIcon className="w-6 h-6" />
          {activeView === 'tags' && (
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-primary rounded-r-full -ml-3 md:-ml-5"></div>
          )}
        </button>
      )}

      {/* Schedule Button */}
      {isScheduleEnabled && (
        <button
          onClick={() => onViewChange('schedule')}
          className={`p-3 rounded-lg mb-4 transition-all duration-200 group relative z-10 ${
            activeView === 'schedule' ? 'bg-white shadow-sm text-primary' : 'text-gray-400 hover:text-gray-600'
          }`}
          title="スケジュール"
        >
          <CalendarIcon className="w-6 h-6" />
          {activeView === 'schedule' && (
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-primary rounded-r-full -ml-3 md:-ml-5"></div>
          )}
        </button>
      )}

      {/* Deadline Button */}
      {isDeadlineEnabled && (
        <button
          onClick={() => onViewChange('deadline')}
          className={`p-3 rounded-lg mb-4 transition-all duration-200 group relative z-10 ${
            activeView === 'deadline' ? 'bg-white shadow-sm text-primary' : 'text-gray-400 hover:text-gray-600'
          }`}
          title="締切日"
        >
          <FlagIcon className="w-6 h-6" />
          {activeView === 'deadline' && (
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-primary rounded-r-full -ml-3 md:-ml-5"></div>
          )}
        </button>
      )}

      {/* Suggest Button */}
      {isSuggestEnabled && (
        <button
          onClick={() => onViewChange('suggest')}
          className={`p-3 rounded-lg mb-4 transition-all duration-200 group relative z-10 ${
            activeView === 'suggest' ? 'bg-white shadow-sm text-primary' : 'text-gray-400 hover:text-gray-600'
          }`}
          title="サジェスト"
        >
          <LightbulbIcon className="w-6 h-6" />
          {activeView === 'suggest' && (
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-primary rounded-r-full -ml-3 md:-ml-5"></div>
          )}
        </button>
      )}
    </div>
  );
};
