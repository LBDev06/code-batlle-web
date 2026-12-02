import React from 'react';
import Link from 'next/link';
import { PixelIcon } from '@/components/ui';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#0B0D14] pixel-grid-bg flex flex-col">
      <header className="border-b-2 border-[#2A3248] bg-[#0B0D14]/90 px-4 py-4">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-[#F1F5F9] hover:text-[#38BDF8] transition-colors"
          >
            <span className="flex h-8 w-8 items-center justify-center border-2 border-[#38BDF8] bg-[#131722] text-[#38BDF8] pixel-shadow-sm">
              <PixelIcon name="swords" size={16} />
            </span>
            <span className="font-pixel text-sm tracking-wider">
              CODE<span className="text-[#38BDF8]">BATTLE</span>
            </span>
          </Link>
          <Link
            href="/"
            className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8] hover:text-[#F1F5F9]"
          >
            Voltar ao início
          </Link>
        </div>
      </header>
      <main className="flex flex-1 items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md">{children}</div>
      </main>
    </div>
  );
}
