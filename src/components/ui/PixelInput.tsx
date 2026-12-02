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
            className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]"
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
            'w-full rounded-none border-2 bg-[#0B0D14] px-3 py-2.5 text-sm text-[#F1F5F9] placeholder:text-[#64748B] transition-colors',
            'focus:outline-none focus:border-[#38BDF8]',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            error ? 'border-[#EF4444]' : 'border-[#2A3248]',
            className,
          )}
          {...props}
        />
        {error && (
          <p id={errorId} role="alert" className="text-xs text-[#F87171]">
            {error}
          </p>
        )}
        {!error && helperText && (
          <p id={helperId} className="text-xs text-[#64748B]">
            {helperText}
          </p>
        )}
      </div>
    );
  },
);
