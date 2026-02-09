
import React from 'react';
import { ButtonType } from '../types';

interface NumberButtonProps {
  number: number;
  type: ButtonType;
  isSelected: boolean;
  isPredicted: boolean;
  onClick: (num: number) => void;
  disabled?: boolean;
}

const NumberButton: React.FC<NumberButtonProps> = ({
  number,
  type,
  isSelected,
  isPredicted,
  onClick,
  disabled
}) => {
  const baseClasses = "relative w-full aspect-square rounded-xl flex items-center justify-center text-lg font-bold transition-all duration-200 active:scale-90 select-none shadow-lg border-2";
  
  const typeClasses = type === ButtonType.DAY
    ? isSelected 
      ? "bg-blue-700 border-blue-400 text-white" 
      : "bg-blue-950 border-blue-900 text-blue-200 hover:bg-blue-900"
    : isSelected
      ? "bg-orange-600 border-orange-400 text-white"
      : "bg-orange-950 border-orange-900 text-orange-200 hover:bg-orange-900";

  const predictOverlay = isPredicted ? "predict-highlight ring-4 ring-yellow-400 ring-opacity-50 z-10" : "";

  return (
    <button
      onClick={() => onClick(number)}
      disabled={disabled}
      className={`${baseClasses} ${typeClasses} ${predictOverlay} ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
    >
      {number}
      {isPredicted && (
        <div className="absolute -top-2 -right-2 bg-yellow-400 text-black text-[10px] px-1.5 py-0.5 rounded-full font-black shadow-sm">
          ★
        </div>
      )}
    </button>
  );
};

export default NumberButton;
