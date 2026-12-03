import React, { useId } from 'react';
import { cn } from './cn';

export interface PixelInputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const PixelInput = React.forwardRef<HTMLInputElement, PixelInputProps>(
  function PixelInput(
    { label, error, helperText, id, className, ...props },
    ref,
  ) {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const errorId = `${inputId}-error`;
    const helperId = `${inputId}-helper`;

    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="text-xs font-medium text-[#98A0AD]"
          >
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={Boolean(error)}
          aria-describedby={
            error ? errorId : helperText ? helperId : undefined
          }
          className={cn(
            'w-full rounded-lg border bg-[#131416] px-3.5 py-2.5 text-sm text-[#F0F2F5] placeholder:text-[#666F7D] transition-all duration-200',
            '[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none',
            'focus:outline-none focus:border-[#4C7EFF]/80 focus:ring-2 focus:ring-[#4C7EFF]/20',
            'disabled:opacity-45 disabled:cursor-not-allowed',
            error
              ? 'border-[#F05A5A]/70 focus:border-[#F05A5A] focus:ring-[#F05A5A]/20'
              : 'border-white/[0.1] hover:border-white/[0.18]',
            className,
          )}
          {...props}
        />
        {error && (
          <p id={errorId} role="alert" className="text-xs text-[#FF8585]">
            {error}
          </p>
        )}
        {!error && helperText && (
          <p id={helperId} className="text-xs text-[#666F7D]">
            {helperText}
          </p>
        )}
      </div>
    );
  },
);
