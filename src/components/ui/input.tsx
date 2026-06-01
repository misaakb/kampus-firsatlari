'use client';

import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className = '', label, error, helperText, type = 'text', ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label && (
          <label className="text-xs font-semibold text-gray-700 dark:text-slate-300 ml-1">
            {label}
          </label>
        )}
        <input
          type={type}
          ref={ref}
          className={`px-3 py-2 text-sm rounded-lg bg-white/70 dark:bg-slate-900/50 border ${
            error 
              ? 'border-red-500 focus:ring-red-500/50 focus:border-red-500' 
              : 'border-gray-300 dark:border-slate-800 focus:ring-brand-500/30 focus:border-brand-500'
          } text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-slate-600 focus:outline-none focus:ring-2 transition-all duration-200 ${className}`}
          {...props}
        />
        {error && (
          <span className="text-[11px] font-medium text-red-500 ml-1">
            {error}
          </span>
        )}
        {!error && helperText && (
          <span className="text-[11px] text-gray-400 dark:text-slate-500 ml-1">
            {helperText}
          </span>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
