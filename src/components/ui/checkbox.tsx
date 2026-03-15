import React, { useState } from 'react';

interface CheckboxProps {
  checked?: boolean;
  onChange?: (checked: boolean) => void;
  className?: string;
}

export const Checkbox: React.FC<CheckboxProps> = ({ checked = false, onChange, className }) => {
  const [isChecked, setIsChecked] = useState(checked);

  const handleChange = () => {
    const newCheckedState = !isChecked;
    setIsChecked(newCheckedState);
    if (onChange) onChange(newCheckedState);
  };

  return (
    <div className="flex items-center space-x-2">
      {/* Checkbox invisible, but functional */}
      <input
        type="checkbox"
        checked={isChecked}
        onChange={handleChange}
        className="hidden" // Hacemos el checkbox invisible
      />
      {/* Custom visual checkbox */}
      <div
        onClick={handleChange}
        className={`w-5 h-5 rounded-sm border-2 border-gray-300 flex items-center justify-center cursor-pointer
          ${isChecked ? 'bg-primary' : 'bg-white'} 
          ${className}`}
      >
        {isChecked && <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
        </svg>}
      </div>
    </div>
  );
};