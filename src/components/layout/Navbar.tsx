'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { AVATARS, getRankTier } from '@/domain';
import { PixelBadge, PixelButton, PixelIcon, cn } from '@/components/ui';
import { useSession } from '@/stores/session-store';

export function Navbar() {
  const { user, logout } = useSession();
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.push('/');
  };

  const navItems = [
    { href: '/lobby', label: 'Lobby', icon: 'swords' as const },
    { href: '/leaderboard', label: 'Ranking', icon: 'trophy' as const },
    { href: '/profile', label: 'Perfil', icon: 'user' as const },
  ];

  const userAvatar = user
    ? AVATARS.find((a) => a.id === user.avatarId) ?? AVATARS[0]!
    : null;
  const userTier = user ? getRankTier(user.elo) : null;

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#131416]/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-8">
          <Link
            href={user ? '/lobby' : '/'}
            className="group flex items-center gap-2.5 text-[#F0F2F5] transition-opacity duration-200 hover:opacity-90"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#4C7EFF]/30 bg-[#4C7EFF]/12 text-[#7CA3FF] transition-transform duration-200 group-hover:scale-[1.04]">
              <PixelIcon name="swords" size={16} />
            </span>
            <span className="font-display text-base font-semibold tracking-tight text-[#F0F2F5]">
              Code Battle
            </span>
          </Link>

          {user && (
            <nav
              aria-label="Navegação principal"
              className="hidden md:flex items-center gap-1 rounded-xl border border-white/[0.06] bg-white/[0.02] p-1"
            >
              {navItems.map((item) => {
                const isActive = pathname?.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      'inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium transition-all duration-200',
                      isActive
                        ? 'bg-white/[0.09] text-[#F0F2F5] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]'
                        : 'text-[#98A0AD] hover:bg-white/[0.04] hover:text-[#F0F2F5]',
                    )}
                  >
                    <PixelIcon
                      name={item.icon}
                      size={14}
                      className={
                        isActive ? 'text-[#7CA3FF]' : 'text-[#666F7D]'
                      }
                    />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          {user && userAvatar && userTier ? (
            <>
              <Link
                href="/profile"
                className="flex items-center gap-2.5 rounded-full border border-white/[0.08] bg-[#1A1C20] py-1 pl-2 pr-1.5 transition-all duration-200 hover:border-white/[0.18] hover:bg-[#22252B]"
              >
                <span
                  aria-hidden="true"
                  className="flex h-6 w-6 items-center justify-center rounded-full bg-white/[0.05] text-xs"
                >
                  {userAvatar.glyph}
                </span>
                <span className="hidden sm:inline text-xs font-medium text-[#F0F2F5]">
                  {user.username}
                </span>
                <PixelBadge
                  variant={userTier.badgeVariant}
                  className="font-mono tabular-nums"
                >
                  {user.elo} ELO
                </PixelBadge>
              </Link>
              <PixelButton
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                aria-label="Sair da conta"
              >
                <PixelIcon name="logout" size={14} />
                <span className="hidden sm:inline">Sair</span>
              </PixelButton>
            </>
          ) : (
            <>
              <Link href="/login">
                <PixelButton variant="ghost" size="sm">
                  Entrar
                </PixelButton>
              </Link>
              <Link href="/register">
                <PixelButton variant="primary" size="sm" pixelFont>
                  Criar conta
                </PixelButton>
              </Link>
            </>
          )}
        </div>
      </div>

      {user && (
        <nav
          aria-label="Navegação móvel"
          className="flex items-center justify-around border-t border-white/[0.06] px-2 py-1.5 md:hidden"
        >
          {navItems.map((item) => {
            const isActive = pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors',
                  isActive
                    ? 'bg-white/[0.08] text-[#F0F2F5]'
                    : 'text-[#98A0AD] hover:text-[#F0F2F5]',
                )}
              >
                <PixelIcon name={item.icon} size={13} />
                {item.label}
              </Link>
            );
          })}
        </nav>
      )}
    </header>
  );
}
