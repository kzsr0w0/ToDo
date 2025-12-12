
import React from 'react';
import { Task } from '../types';
import { FlagIcon } from './Icons';

export type DeadlineFilterType = 'all' | 'overdue' | 'today' | 'tomorrow' | 'week' | 'later' | 'none';

interface DeadlineListProps {
  tasks: Task[];
  activeFilter: DeadlineFilterType;
  onSelectFilter: (filter: DeadlineFilterType) => void;
  isOpen: boolean;
  isGradientEnabled?: boolean;
}

export const DeadlineList: React.FC<DeadlineListProps> = ({
  tasks,
  activeFilter,
  onSelectFilter,
  isOpen,
  isGradientEnabled
}) => {
  // Helpers to categorize tasks
  const getStartOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const todayStart = getStartOfDay(new Date());
  const tomorrowStart = todayStart + 86400000;
  const nextWeekStart = todayStart + 86400000 * 7;

  const incompleteTasks = tasks.filter(t => !t.completed);

  const counts = {
    all: incompleteTasks.filter(t => t.deadline).length,
    overdue: incompleteTasks.filter(t => t.deadline && t.deadline < todayStart).length,
    today: incompleteTasks.filter(t => t.deadline && t.deadline >= todayStart && t.deadline < tomorrowStart).length,
    tomorrow: incompleteTasks.filter(t => t.deadline && t.deadline >= tomorrowStart && t.deadline < tomorrowStart + 86400000).length,
    week: incompleteTasks.filter(t => t.deadline && t.deadline >= tomorrowStart + 86400000 && t.deadline < nextWeekStart).length,
    later: incompleteTasks.filter(t => t.deadline && t.deadline >= nextWeekStart).length,
    none: incompleteTasks.filter(t => !t.deadline).length,
  };

  const renderItem = (filter: DeadlineFilterType, label: string, count: number, colorClass: string = "") => (
    <button
      onClick={() => onSelectFilter(filter)}
      className={`w-full flex items-center justify-between py-2 px-3 rounded transition-colors mb-1 ${
        activeFilter === filter 
          ? 'bg-primary text-white' 
          : 'text-gray-500 hover:text-primary hover:bg-gray-100'
      }`}
    >
      <span className={`font-medium ${activeFilter !== filter && colorClass}`}>{label}</span>
      {count > 0 && (
        <span className={`text-xs px-2 py-0.5 rounded-full ${
          activeFilter === filter ? 'bg-white text-primary' : 'bg-gray-200 text-gray-500'
        }`}>
          {count}
        </span>
      )}
    </button>
  );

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
        <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-6">締切日</h2>

        <div className="space-y-1">
           {renderItem('all', 'すべての締切', counts.all)}
           <div className="h-px bg-gray-200 my-2"></div>
           {renderItem('overdue', '期限切れ', counts.overdue, 'text-red-500')}
           {renderItem('today', '今日', counts.today)}
           {renderItem('tomorrow', '明日', counts.tomorrow)}
           {renderItem('week', '今週 (以降)', counts.week)}
           {renderItem('later', '来週以降', counts.later)}
           <div className="h-px bg-gray-200 my-2"></div>
           {renderItem('none', '締切なし', counts.none)}
        </div>
      </div>
    </div>
  );
};
