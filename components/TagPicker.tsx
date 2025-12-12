
import React, { useState, useRef, useEffect } from 'react';
import { Tag } from '../types';
import { TagIcon, PlusIcon } from './Icons';

interface TagPickerProps {
  availableTags: Tag[];
  selectedTagIds: string[];
  onToggleTag: (tagId: string) => void;
  onCreateTag: (tagName: string) => void;
}

export const TagPicker: React.FC<TagPickerProps> = ({
  availableTags,
  selectedTagIds,
  onToggleTag,
  onCreateTag
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setInput('');
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && input.trim()) {
      e.preventDefault();
      // Check if tag already exists
      const existing = availableTags.find(t => t.name.toLowerCase() === input.trim().toLowerCase());
      if (existing) {
        if (!selectedTagIds.includes(existing.id)) {
          onToggleTag(existing.id);
        }
      } else {
        onCreateTag(input.trim());
      }
      setInput('');
    }
  };

  return (
    <div className="relative inline-block" ref={containerRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="text-gray-300 hover:text-black transition-colors p-1"
        aria-label="タグを追加"
      >
        <TagIcon className="w-4 h-4" />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-2 w-48 bg-white border border-gray-100 shadow-xl rounded-sm z-50 p-2 animate-in fade-in zoom-in-95 duration-100">
          
          <input 
            autoFocus
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="タグを入力..."
            className="w-full bg-gray-50 text-sm px-2 py-1 outline-none border-b border-transparent focus:border-gray-200 mb-2"
          />

          <div className="max-h-32 overflow-y-auto space-y-1">
            {availableTags
              .filter(t => t.name.toLowerCase().includes(input.toLowerCase()))
              .map(tag => (
                <button
                  key={tag.id}
                  onClick={() => onToggleTag(tag.id)}
                  className={`w-full text-left px-2 py-1 text-sm rounded-sm flex items-center justify-between group ${
                    selectedTagIds.includes(tag.id) ? 'bg-gray-100 font-medium' : 'hover:bg-gray-50'
                  }`}
                >
                  <span className="truncate">#{tag.name}</span>
                  {selectedTagIds.includes(tag.id) && (
                    <div className="w-1.5 h-1.5 rounded-full bg-black"></div>
                  )}
                </button>
            ))}
            
            {input.trim() && !availableTags.find(t => t.name.toLowerCase() === input.trim().toLowerCase()) && (
              <button
                onClick={() => {
                  onCreateTag(input.trim());
                  setInput('');
                }}
                className="w-full text-left px-2 py-1 text-sm text-gray-500 hover:text-black hover:bg-gray-50 rounded-sm"
              >
                "{input}" を作成
              </button>
            )}
            
            {availableTags.length === 0 && !input && (
               <div className="text-xs text-gray-300 px-2 py-1">タグはまだありません</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
