import React from 'react';
import Link from 'next/link';
import { PixelIcon } from '@/components/ui';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="studio-ambient-bg min-h-screen flex flex-col">
      <header className="border-b border-white/[0.07] bg-[#131416]/75 px-4 py-4 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-[#F0F2F5] transition-opacity duration-200 hover:opacity-90"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#4C7EFF]/30 bg-[#4C7EFF]/12 text-[#7CA3FF]">
              <PixelIcon name="swords" size={16} />
            </span>
            <span className="font-display text-base font-semibold tracking-tight">
              Code Battle
            </span>
          </Link>
          <Link
            href="/"
            className="text-xs font-medium text-[#98A0AD] transition-colors hover:text-[#F0F2F5]"
          >
            Voltar ao início
          </Link>
        </div>
      </header>
      <main className="flex flex-1 items-center justify-center p-4 sm:p-6">
        <div className="animate-reveal w-full max-w-md">{children}</div>
      </main>
    </div>
  );
}
