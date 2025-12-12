
import React from 'react';
import { XIcon } from './Icons';
import { ThemeColor } from '../types';

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  isProjectsEnabled: boolean;
  onToggleProjects: (enabled: boolean) => void;
  isTagsEnabled: boolean;
  onToggleTags: (enabled: boolean) => void;
  isScheduleEnabled: boolean;
  onToggleSchedule: (enabled: boolean) => void;
  isSuggestEnabled: boolean;
  onToggleSuggest: (enabled: boolean) => void;
  isDeadlineEnabled: boolean;
  onToggleDeadline: (enabled: boolean) => void;
  currentTheme: ThemeColor;
  onThemeChange: (color: ThemeColor) => void;
  isGradientEnabled: boolean;
  onToggleGradient: (enabled: boolean) => void;
}

const THEME_COLORS: { color: string; label: string }[] = [
  { color: '#000000', label: 'ブラック' },
  { color: '#1e3a8a', label: 'ネイビー' },
  { color: '#14532d', label: 'フォレスト' },
  { color: '#7f1d1d', label: 'ワイン' },
  { color: '#581c87', label: 'パープル' },
  { color: '#ea580c', label: 'オレンジ' },
];

export const SettingsPanel: React.FC<SettingsPanelProps> = ({ 
  isOpen, 
  onClose,
  isProjectsEnabled,
  onToggleProjects,
  isTagsEnabled,
  onToggleTags,
  isScheduleEnabled,
  onToggleSchedule,
  isSuggestEnabled,
  onToggleSuggest,
  isDeadlineEnabled,
  onToggleDeadline,
  currentTheme,
  onThemeChange,
  isGradientEnabled,
  onToggleGradient
}) => {
  return (
    <div 
      className={`
        flex-shrink-0 bg-white border-l border-gray-200 transition-all duration-300 ease-in-out flex flex-col z-30 shadow-xl
        ${isOpen ? 'w-full sm:w-80 opacity-100' : 'w-0 opacity-0 overflow-hidden'}
      `}
    >
      {/* Header */}
      <div className="p-6 flex items-center justify-between border-b border-gray-100">
        <h2 className="text-xl font-bold">設定</h2>
        <button 
          onClick={onClose}
          className="p-2 text-gray-400 hover:text-primary transition-colors"
          aria-label="設定を閉じる"
        >
          <XIcon className="w-5 h-5" />
        </button>
      </div>

      {/* Content */}
      <div className="p-6 space-y-8 overflow-y-auto flex-1">
        
        {/* Module Toggles */}
        <section>
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">モジュール</h3>
          <div className="space-y-4">
            
            {/* Project Module Toggle */}
            <div 
              className="flex items-center justify-between cursor-pointer group"
              onClick={() => onToggleProjects(!isProjectsEnabled)}
            >
              <span className={`transition-colors ${isProjectsEnabled ? 'text-primary font-medium' : 'text-gray-600'}`}>
                プロジェクト
              </span>
              <div 
                className={`w-10 h-5 rounded-full relative transition-colors ${
                  isProjectsEnabled ? 'bg-primary' : 'bg-gray-200'
                }`}
              >
                <div 
                  className={`w-3 h-3 bg-white rounded-full absolute top-1 shadow-sm transition-transform duration-200 ${
                    isProjectsEnabled ? 'left-6' : 'left-1'
                  }`}
                ></div>
              </div>
            </div>

            {/* Tags Module Toggle */}
            <div 
              className="flex items-center justify-between cursor-pointer group"
              onClick={() => onToggleTags(!isTagsEnabled)}
            >
              <span className={`transition-colors ${isTagsEnabled ? 'text-primary font-medium' : 'text-gray-600'}`}>
                タグ
              </span>
              <div 
                className={`w-10 h-5 rounded-full relative transition-colors ${
                  isTagsEnabled ? 'bg-primary' : 'bg-gray-200'
                }`}
              >
                <div 
                  className={`w-3 h-3 bg-white rounded-full absolute top-1 shadow-sm transition-transform duration-200 ${
                    isTagsEnabled ? 'left-6' : 'left-1'
                  }`}
                ></div>
              </div>
            </div>

            {/* Schedule Module Toggle */}
             <div 
              className="flex items-center justify-between cursor-pointer group"
              onClick={() => onToggleSchedule(!isScheduleEnabled)}
            >
              <span className={`transition-colors ${isScheduleEnabled ? 'text-primary font-medium' : 'text-gray-600'}`}>
                スケジュール（実行日）
              </span>
              <div 
                className={`w-10 h-5 rounded-full relative transition-colors ${
                  isScheduleEnabled ? 'bg-primary' : 'bg-gray-200'
                }`}
              >
                <div 
                  className={`w-3 h-3 bg-white rounded-full absolute top-1 shadow-sm transition-transform duration-200 ${
                    isScheduleEnabled ? 'left-6' : 'left-1'
                  }`}
                ></div>
              </div>
            </div>

            {/* Deadlines Module Toggle */}
            <div 
              className="flex items-center justify-between cursor-pointer group"
              onClick={() => onToggleDeadline(!isDeadlineEnabled)}
            >
              <span className={`transition-colors ${isDeadlineEnabled ? 'text-primary font-medium' : 'text-gray-600'}`}>
                締切日
              </span>
              <div 
                className={`w-10 h-5 rounded-full relative transition-colors ${
                  isDeadlineEnabled ? 'bg-primary' : 'bg-gray-200'
                }`}
              >
                <div 
                  className={`w-3 h-3 bg-white rounded-full absolute top-1 shadow-sm transition-transform duration-200 ${
                    isDeadlineEnabled ? 'left-6' : 'left-1'
                  }`}
                ></div>
              </div>
            </div>

            {/* Suggestions Module Toggle */}
            <div 
              className="flex items-center justify-between cursor-pointer group"
              onClick={() => onToggleSuggest(!isSuggestEnabled)}
            >
              <span className={`transition-colors ${isSuggestEnabled ? 'text-primary font-medium' : 'text-gray-600'}`}>
                サジェスト
              </span>
              <div 
                className={`w-10 h-5 rounded-full relative transition-colors ${
                  isSuggestEnabled ? 'bg-primary' : 'bg-gray-200'
                }`}
              >
                <div 
                  className={`w-3 h-3 bg-white rounded-full absolute top-1 shadow-sm transition-transform duration-200 ${
                    isSuggestEnabled ? 'left-6' : 'left-1'
                  }`}
                ></div>
              </div>
            </div>

          </div>
          <p className="text-xs text-gray-300 mt-4">ワークフローに合わせて機能を有効化します。</p>
        </section>

        {/* Data Management */}
        <section>
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">データ</h3>
          <button className="text-sm text-red-600 hover:text-red-800 underline decoration-red-200">
            すべてのデータを消去
          </button>
        </section>

        {/* Appearance (Moved to Bottom) */}
        <section className="pt-4 border-t border-gray-100">
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">外観</h3>
          
          <div className="space-y-4">
            {/* Color Palette */}
            <div>
              <p className="text-xs text-gray-500 mb-2">アクセントカラー</p>
              <div className="flex flex-wrap gap-2 items-center">
                {THEME_COLORS.map(({ color, label }) => (
                  <button
                    key={color}
                    onClick={() => onThemeChange(color)}
                    className={`w-6 h-6 rounded-full border border-gray-100 transition-transform hover:scale-110 focus:outline-none ${
                      currentTheme === color ? 'ring-2 ring-offset-1 ring-gray-300 scale-110' : ''
                    }`}
                    style={{ backgroundColor: color }}
                    title={label}
                    aria-label={label}
                  />
                ))}
                
                {/* Custom Color Picker */}
                <div className="relative w-6 h-6 rounded-full overflow-hidden border border-gray-200 transition-transform hover:scale-110">
                   <input 
                    type="color" 
                    value={currentTheme}
                    onChange={(e) => onThemeChange(e.target.value)}
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[150%] h-[150%] p-0 border-0 cursor-pointer"
                    title="カスタムカラー"
                   />
                </div>
              </div>
            </div>

            {/* Gradient Toggle */}
            <div 
              className="flex items-center justify-between cursor-pointer group"
              onClick={() => onToggleGradient(!isGradientEnabled)}
            >
              <span className={`transition-colors text-sm ${isGradientEnabled ? 'text-primary font-medium' : 'text-gray-600'}`}>
                グラデーション背景
              </span>
              <div 
                className={`w-8 h-4 rounded-full relative transition-colors ${
                  isGradientEnabled ? 'bg-primary' : 'bg-gray-200'
                }`}
              >
                <div 
                  className={`w-2.5 h-2.5 bg-white rounded-full absolute top-0.5 shadow-sm transition-transform duration-200 ${
                    isGradientEnabled ? 'left-5' : 'left-0.5'
                  }`}
                ></div>
              </div>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
};
