
import React, { useState } from 'react';
import { Suggestion, SuggestionFrequency, UpdateSuggestionDTO } from '../types';
import { PlusIcon, TrashIcon, EditIcon, CheckIcon, XIcon } from './Icons';

interface SuggestionListProps {
  suggestions: Suggestion[];
  onCreateSuggestion: (title: string, frequency: SuggestionFrequency, frequencyValue: number) => void;
  onUpdateSuggestion: (id: string, dto: UpdateSuggestionDTO) => void;
  onDeleteSuggestion: (id: string) => void;
  isOpen: boolean;
  isGradientEnabled?: boolean;
}

export const SuggestionList: React.FC<SuggestionListProps> = ({
  suggestions,
  onCreateSuggestion,
  onUpdateSuggestion,
  onDeleteSuggestion,
  isOpen,
  isGradientEnabled
}) => {
  // Create State
  const [isCreating, setIsCreating] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [frequency, setFrequency] = useState<SuggestionFrequency>('weekly');
  const [weekDay, setWeekDay] = useState(1); // 0-6 (Sunday-Saturday)
  const [monthDay, setMonthDay] = useState(1); // 1-31

  // Edit State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editFrequency, setEditFrequency] = useState<SuggestionFrequency>('weekly');
  const [editWeekDay, setEditWeekDay] = useState(1);
  const [editMonthDay, setEditMonthDay] = useState(1);

  const days = ["日曜日", "月曜日", "火曜日", "水曜日", "木曜日", "金曜日", "土曜日"];

  const handleCreate = () => {
    if (newTitle.trim()) {
      let value = 0;
      if (frequency === 'weekly') value = weekDay;
      if (frequency === 'monthly') value = monthDay;
      
      onCreateSuggestion(newTitle.trim(), frequency, value);
      
      setNewTitle('');
      setIsCreating(false);
    }
  };

  const startEditing = (s: Suggestion) => {
    setEditingId(s.id);
    setEditTitle(s.title);
    
    // Determine frequency and value safely
    const freq = s.frequency || 'weekly';
    setEditFrequency(freq);

    if (freq === 'weekly') {
        setEditWeekDay(s.frequencyValue ?? (s as any).dayOfWeek ?? 1);
    } else if (freq === 'monthly') {
        setEditMonthDay(s.frequencyValue ?? 1);
    } else {
        // Daily or others
        setEditWeekDay(1);
        setEditMonthDay(1);
    }
  };

  const handleUpdate = () => {
    if (editingId && editTitle.trim()) {
        let value = 0;
        if (editFrequency === 'weekly') value = editWeekDay;
        if (editFrequency === 'monthly') value = editMonthDay;

        onUpdateSuggestion(editingId, {
            title: editTitle.trim(),
            frequency: editFrequency,
            frequencyValue: value
        });
        setEditingId(null);
    }
  };

  const handleKeyDownCreate = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleCreate();
    if (e.key === 'Escape') {
      setIsCreating(false);
      setNewTitle('');
    }
  };

  const formatFrequency = (s: Suggestion) => {
    if (s.frequency === 'daily') return '毎日';
    if (s.frequency === 'weekly') return `毎週 ${days[s.frequencyValue] || ''}`;
    if (s.frequency === 'monthly') return `毎月 ${s.frequencyValue}日`;
    // Fallback for old data or errors
    if ((s as any).dayOfWeek !== undefined) return `毎週 ${days[(s as any).dayOfWeek]}`;
    return '不明';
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
        <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-6">サジェスト管理</h2>
        <p className="text-xs text-gray-400 mb-6">
          繰り返しタスクを追加します。指定した条件で提案として表示されます。
        </p>

        <div className="space-y-1 mb-6">
          {suggestions.length === 0 && !isCreating && (
             <p className="text-sm text-gray-400 italic px-3">サジェストはまだありません。</p>
          )}

          {suggestions.map(suggestion => {
            if (editingId === suggestion.id) {
                // EDIT MODE
                return (
                    <div key={suggestion.id} className="bg-white p-3 rounded shadow-sm border border-gray-200 mb-2">
                         <input
                            autoFocus
                            type="text"
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            placeholder="タスク名"
                            className="w-full bg-transparent border-b border-gray-300 outline-none pb-1 text-sm placeholder-gray-400 mb-2"
                        />
                        <div className="mb-2">
                            <select 
                                value={editFrequency}
                                onChange={(e) => setEditFrequency(e.target.value as SuggestionFrequency)}
                                className="text-xs bg-gray-50 p-1 rounded border border-gray-200 outline-none w-full mb-2"
                            >
                                <option value="daily">毎日</option>
                                <option value="weekly">毎週</option>
                                <option value="monthly">毎月</option>
                            </select>

                            {editFrequency === 'weekly' && (
                                <select 
                                    value={editWeekDay} 
                                    onChange={(e) => setEditWeekDay(Number(e.target.value))}
                                    className="text-xs bg-gray-50 p-1 rounded border border-gray-200 outline-none w-full"
                                >
                                    {days.map((d, i) => (
                                        <option key={i} value={i}>{d}</option>
                                    ))}
                                </select>
                            )}

                            {editFrequency === 'monthly' && (
                                <div className="flex items-center text-xs text-gray-500">
                                    <input 
                                        type="number" 
                                        min="1" 
                                        max="31" 
                                        value={editMonthDay}
                                        onChange={(e) => setEditMonthDay(Math.max(1, Math.min(31, Number(e.target.value))))}
                                        className="bg-gray-50 p-1 rounded border border-gray-200 outline-none w-12 mr-2"
                                    />
                                    日
                                </div>
                            )}
                        </div>
                        <div className="flex justify-end gap-2">
                            <button onClick={() => setEditingId(null)} className="p-1 text-gray-400 hover:text-primary">
                                <XIcon className="w-4 h-4" />
                            </button>
                            <button onClick={handleUpdate} className="p-1 text-primary hover:text-green-600">
                                <CheckIcon className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                );
            }

            // DISPLAY MODE
            return (
                <div 
                key={suggestion.id} 
                className="group flex items-center justify-between py-2 px-3 rounded transition-colors text-gray-600 hover:text-primary hover:bg-gray-100"
                >
                <div className="flex-1 min-w-0 mr-2">
                    <div className="truncate font-medium">{suggestion.title}</div>
                    <div className="text-xs text-gray-400">{formatFrequency(suggestion)}</div>
                </div>
                
                <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                        onClick={() => startEditing(suggestion)}
                        className="p-1 text-gray-300 hover:text-primary"
                    >
                        <EditIcon className="w-3 h-3" />
                    </button>
                    <button
                        onClick={() => onDeleteSuggestion(suggestion.id)}
                        className="p-1 text-gray-300 hover:text-red-500 ml-1"
                    >
                        <TrashIcon className="w-3 h-3" />
                    </button>
                </div>
                </div>
            );
          })}
        </div>

        {/* Create Input */}
        {isCreating ? (
          <div className="px-3 bg-white p-3 rounded shadow-sm border border-gray-100">
             <input
              autoFocus
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              onKeyDown={handleKeyDownCreate}
              placeholder="タスク名"
              className="w-full bg-transparent border-b border-gray-300 outline-none pb-1 text-sm placeholder-gray-400 mb-2"
            />
            
            {/* Frequency Selector */}
            <div className="mb-2">
                <select 
                    value={frequency}
                    onChange={(e) => setFrequency(e.target.value as SuggestionFrequency)}
                    className="text-xs bg-gray-50 p-1 rounded border border-gray-200 outline-none w-full mb-2"
                >
                    <option value="daily">毎日</option>
                    <option value="weekly">毎週</option>
                    <option value="monthly">毎月</option>
                </select>

                {/* Conditional Inputs */}
                {frequency === 'weekly' && (
                    <select 
                        value={weekDay} 
                        onChange={(e) => setWeekDay(Number(e.target.value))}
                        className="text-xs bg-gray-50 p-1 rounded border border-gray-200 outline-none w-full"
                    >
                        {days.map((d, i) => (
                            <option key={i} value={i}>{d}</option>
                        ))}
                    </select>
                )}

                {frequency === 'monthly' && (
                    <div className="flex items-center text-xs text-gray-500">
                        <input 
                            type="number" 
                            min="1" 
                            max="31" 
                            value={monthDay}
                            onChange={(e) => setMonthDay(Math.max(1, Math.min(31, Number(e.target.value))))}
                            className="bg-gray-50 p-1 rounded border border-gray-200 outline-none w-12 mr-2"
                        />
                        日
                    </div>
                )}
            </div>

            <div className="flex justify-end gap-2">
                <button onClick={() => setIsCreating(false)} className="text-xs text-gray-400 hover:text-primary">キャンセル</button>
                <button onClick={handleCreate} className="text-xs bg-primary text-white px-2 py-1 rounded">追加</button>
            </div>
          </div>
        ) : (
          <button 
            onClick={() => setIsCreating(true)}
            className="flex items-center text-gray-400 hover:text-primary transition-colors py-2 px-3 text-sm"
          >
            <PlusIcon className="w-4 h-4 mr-3" />
            新規サジェスト
          </button>
        )}
      </div>
    </div>
  );
};
