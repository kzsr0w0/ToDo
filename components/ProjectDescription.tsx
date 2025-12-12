import React, { useState, useEffect, useRef } from 'react';

interface ProjectDescriptionProps {
  description: string | undefined;
  onUpdate: (description: string) => void;
}

export const ProjectDescription: React.FC<ProjectDescriptionProps> = ({ description = '', onUpdate }) => {
  const [value, setValue] = useState(description);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setValue(description);
  }, [description]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [value]);

  const handleBlur = () => {
    if (value !== description) {
      onUpdate(value);
    }
  };

  return (
    <div className="mb-8">
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onBlur={handleBlur}
        placeholder="説明を追加..."
        className="w-full bg-transparent border-none outline-none resize-none text-gray-500 placeholder:text-gray-300 text-lg font-light py-2"
        rows={1}
        style={{ minHeight: '3rem' }}
      />
    </div>
  );
};