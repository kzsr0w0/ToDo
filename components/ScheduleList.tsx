
import React, { useState, useEffect } from 'react';
import { Task } from '../types';

interface ScheduleListProps {
  tasks: Task[];
  activeDate: Date;
  onSelectDate: (date: Date) => void;
  isOpen: boolean;
  isGradientEnabled?: boolean;
}

export const ScheduleList: React.FC<ScheduleListProps> = ({
  tasks,
  activeDate,
  onSelectDate,
  isOpen,
  isGradientEnabled
}) => {
  const [calendarMonth, setCalendarMonth] = useState(new Date(activeDate));

  useEffect(() => {
    setCalendarMonth(new Date(activeDate));
  }, [activeDate]);

  // --- Calendar Helpers ---
  const daysInMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth(), 1).getDay();

  const handlePrevMonth = () => {
    setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1));
  };

  const isSameDay = (d1: Date, d2: Date) => {
    return d1.getDate() === d2.getDate() &&
           d1.getMonth() === d2.getMonth() &&
           d1.getFullYear() === d2.getFullYear();
  };

  // Generate Calendar Grid
  const renderCalendarGrid = () => {
    const totalDays = daysInMonth(calendarMonth);
    const startDay = firstDayOfMonth(calendarMonth);
    const days = [];

    // Empty cells for offset
    for (let i = 0; i < startDay; i++) {
      days.push(<div key={`empty-${i}`} className="h-8"></div>);
    }

    // Days
    for (let i = 1; i <= totalDays; i++) {
      const current = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), i);
      const isSelected = isSameDay(current, activeDate);
      const isToday = isSameDay(current, new Date());
      
      // Check if tasks exist on this day (incomplete only)
      const hasTasks = tasks.some(t => t.dueDate && isSameDay(new Date(t.dueDate), current) && !t.completed);

      days.push(
        <button
          key={i}
          onClick={() => onSelectDate(current)}
          className={`
            h-8 w-8 rounded-full flex items-center justify-center text-xs relative transition-colors mx-auto
            ${isSelected ? 'bg-primary text-white' : 'text-gray-600 hover:bg-gray-200'}
            ${isToday && !isSelected ? 'font-bold text-primary' : ''}
          `}
        >
          {i}
          {hasTasks && !isSelected && (
            <div className="absolute bottom-1 w-1 h-1 bg-gray-400 rounded-full"></div>
          )}
        </button>
      );
    }
    return days;
  };

  // --- Task List (+/- 1 Day) Helpers ---
  const renderDayList = () => {
    const list = [];
    // -1 to +1 days
    for (let i = -1; i <= 1; i++) {
      const date = new Date(activeDate);
      date.setDate(activeDate.getDate() + i);
      
      const isSelected = i === 0;
      // Filter for tasks on this day that are incomplete
      const dayTasks = tasks.filter(t => t.dueDate && isSameDay(new Date(t.dueDate), date) && !t.completed);
      
      let label = date.toLocaleDateString('ja-JP', { weekday: 'short', month: 'numeric', day: 'numeric' });
      if (isSameDay(date, new Date())) label = "今日";

      list.push(
        <div 
          key={i} 
          className={`mb-6 cursor-pointer group transition-opacity ${isSelected ? '' : 'opacity-60 hover:opacity-100'}`}
          onClick={() => onSelectDate(date)}
        >
          <div className={`text-xs font-semibold uppercase tracking-wider mb-2 ${isSelected ? 'text-primary' : 'text-gray-400'}`}>
            {label}
          </div>
          
          <div className="space-y-1 border-l border-gray-200 pl-3">
            {dayTasks.length > 0 ? (
              dayTasks.map(t => (
                <div key={t.id} className="text-xs text-gray-500 truncate select-none py-0.5">
                  {t.title}
                </div>
              ))
            ) : (
              <div className="text-[10px] text-gray-300 italic">タスクなし</div>
            )}
          </div>
        </div>
      );
    }
    return list;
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
      <div className="p-6 h-full flex flex-col overflow-y-auto relative z-10">
        
        {/* Top: Timeline List */}
        <div className="flex-1 mb-6">
           <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-6">タイムライン</h2>
           {renderDayList()}
        </div>

        {/* Divider */}
        <div className="border-t border-gray-200 mb-6 mt-auto"></div>

        {/* Bottom: Calendar */}
        <div>
            <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">カレンダー</h2>
            
            {/* Month Header */}
            <div className="flex items-center justify-between mb-4">
                <button onClick={handlePrevMonth} className="text-gray-400 hover:text-primary p-1">&lt;</button>
                <span className="text-sm font-medium">
                    {calendarMonth.toLocaleDateString('ja-JP', { month: 'long', year: 'numeric' })}
                </span>
                <button onClick={handleNextMonth} className="text-gray-400 hover:text-primary p-1">&gt;</button>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-7 gap-y-1 text-center">
                {['日','月','火','水','木','金','土'].map(d => (
                    <div key={d} className="text-[10px] text-gray-400 mb-2">{d}</div>
                ))}
                {renderCalendarGrid()}
            </div>
        </div>

      </div>
    </div>
  );
};
