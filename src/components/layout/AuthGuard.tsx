'use client';

import React, { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useSession } from '@/stores/session-store';

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, isHydrated } = useSession();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (isHydrated && !user) {
      const target = pathname ? `?redirect=${encodeURIComponent(pathname)}` : '';
      router.replace(`/login${target}`);
    }
  }, [isHydrated, user, pathname, router]);

  if (!isHydrated) {
    return (
      <div
        role="status"
        className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-[#98A0AD]"
      >
        <span className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-[#4C7EFF]/30 border-t-[#4C7EFF]" />
        <p className="text-xs font-medium text-[#98A0AD]">
          Carregando arena...
        </p>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return <>{children}</>;
}
