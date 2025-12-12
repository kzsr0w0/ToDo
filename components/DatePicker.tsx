
import React, { useState, useRef, useEffect } from 'react';
import { CalendarIcon } from './Icons';

interface DatePickerProps {
  dueDate: number | undefined;
  onSelectDate: (date: number | undefined) => void;
  icon?: React.ReactNode;
}

export const DatePicker: React.FC<DatePickerProps> = ({ dueDate, onSelectDate, icon }) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handlePreset = (daysFromNow: number) => {
    const d = new Date();
    d.setDate(d.getDate() + daysFromNow);
    d.setHours(23, 59, 59, 999); // End of day
    onSelectDate(d.getTime());
    setIsOpen(false);
  };

  const handleCustomDate = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.valueAsNumber) {
        // Correct timezone offset issues roughly by just taking the date part
        const d = new Date(e.target.value);
        d.setHours(23, 59, 59, 999);
        onSelectDate(d.getTime());
        setIsOpen(false);
    }
  };

  return (
    <div className="relative inline-block" ref={containerRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className={`transition-colors p-1 ${dueDate ? 'text-black' : 'text-gray-300 hover:text-black'}`}
        aria-label="日付を設定"
      >
        {icon || <CalendarIcon className="w-4 h-4" />}
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-2 w-48 bg-white border border-gray-100 shadow-xl rounded-sm z-50 p-1 animate-in fade-in zoom-in-95 duration-100">
          <div className="flex flex-col text-sm">
            <button 
                onClick={() => handlePreset(0)} 
                className="text-left px-3 py-2 hover:bg-gray-50 flex justify-between"
            >
                <span>今日</span>
                <span className="text-gray-400 text-xs">
                    {new Date().toLocaleDateString('ja-JP', {weekday: 'short'})}
                </span>
            </button>
            <button 
                onClick={() => handlePreset(1)} 
                className="text-left px-3 py-2 hover:bg-gray-50 flex justify-between"
            >
                 <span>明日</span>
                 <span className="text-gray-400 text-xs">
                    {new Date(Date.now() + 86400000).toLocaleDateString('ja-JP', {weekday: 'short'})}
                 </span>
            </button>
            <button 
                onClick={() => handlePreset(7)} 
                className="text-left px-3 py-2 hover:bg-gray-50 border-b border-gray-100"
            >
                来週
            </button>

            <div className="px-3 py-2">
                <span className="text-xs text-gray-400 block mb-1">日付を指定</span>
                <input 
                    type="date" 
                    className="w-full text-sm outline-none bg-gray-50 rounded px-1 py-1"
                    onChange={handleCustomDate}
                />
            </div>

            {dueDate && (
                 <button 
                    onClick={() => { onSelectDate(undefined); setIsOpen(false); }} 
                    className="text-left px-3 py-2 text-red-500 hover:bg-red-50 text-xs border-t border-gray-100"
                >
                    日付を削除
                </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
