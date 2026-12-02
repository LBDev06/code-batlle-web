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
      className="animate-modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md"
      onClick={closeable ? onClose : undefined}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="pixel-modal-title"
        aria-describedby={description ? 'pixel-modal-description' : undefined}
        onClick={(event) => event.stopPropagation()}
        className={cn(
          'animate-modal-panel w-full max-w-md rounded-2xl border border-white/[0.12] bg-[#1A1C20] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_24px_64px_-16px_rgba(0,0,0,0.75)]',
          className,
        )}
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2
              id="pixel-modal-title"
              className="font-display text-lg font-semibold tracking-tight text-[#F0F2F5]"
            >
              {title}
            </h2>
            {description && (
              <p
                id="pixel-modal-description"
                className="mt-1 text-sm leading-relaxed text-[#98A0AD]"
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
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.03] text-[#98A0AD] transition-all duration-150 hover:border-white/[0.18] hover:bg-white/[0.08] hover:text-[#F0F2F5] cursor-pointer"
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
