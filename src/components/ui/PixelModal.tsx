'use client';

import React, { useEffect } from 'react';
import { cn } from './cn';
import { PixelIcon } from './PixelIcon';

export interface PixelModalProps {
  open: boolean;
  onClose?: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  closeable?: boolean;
  className?: string;
}

export function PixelModal({
  open,
  onClose,
  title,
  description,
  children,
  closeable = true,
  className,
}: PixelModalProps) {
  useEffect(() => {
    if (!open || !closeable || !onClose) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, closeable, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#05060A]/80 p-4 backdrop-blur-[2px]"
      onClick={closeable ? onClose : undefined}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="pixel-modal-title"
        aria-describedby={description ? 'pixel-modal-description' : undefined}
        onClick={(event) => event.stopPropagation()}
        className={cn(
          'w-full max-w-md rounded-none border-2 border-[#3D4966] bg-[#131722] p-6 pixel-shadow',
          className,
        )}
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2
              id="pixel-modal-title"
              className="font-pixel text-base uppercase tracking-wide text-[#F1F5F9]"
            >
              {title}
            </h2>
            {description && (
              <p
                id="pixel-modal-description"
                className="mt-1 text-sm text-[#94A3B8]"
              >
                {description}
              </p>
            )}
          </div>
          {closeable && onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar modal"
              className="border border-[#2A3248] p-1 text-[#94A3B8] hover:border-[#38BDF8] hover:text-[#F1F5F9] cursor-pointer"
            >
              <PixelIcon name="close" size={14} />
            </button>
          )}
        </div>
        {children}
      </div>
    </div>
  );
}
