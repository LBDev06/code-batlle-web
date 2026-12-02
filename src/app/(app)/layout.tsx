'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { AuthGuard } from '@/components/layout/AuthGuard';
import { Navbar } from '@/components/layout/Navbar';

export default function AppShellLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isBattleRoute = pathname?.startsWith('/battle/');

  return (
    <AuthGuard>
      <div className="min-h-screen bg-[#0B0D14] flex flex-col">
        {!isBattleRoute && <Navbar />}
        <div className="flex-1">{children}</div>
      </div>
    </AuthGuard>
  );
}
