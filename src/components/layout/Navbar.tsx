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
    <header className="sticky top-0 z-40 border-b-2 border-[#2A3248] bg-[#0B0D14]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link
            href={user ? '/lobby' : '/'}
            className="flex items-center gap-2.5 text-[#F1F5F9] hover:text-[#38BDF8] transition-colors"
          >
            <span className="flex h-8 w-8 items-center justify-center border-2 border-[#38BDF8] bg-[#131722] text-[#38BDF8] pixel-shadow-sm">
              <PixelIcon name="swords" size={16} />
            </span>
            <span className="font-pixel text-sm sm:text-base tracking-wider">
              CODE<span className="text-[#38BDF8]">BATTLE</span>
            </span>
          </Link>

          {user && (
            <nav aria-label="Navegação principal" className="hidden md:flex items-center gap-1">
              {navItems.map((item) => {
                const isActive = pathname?.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      'inline-flex items-center gap-2 border-2 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition-colors',
                      isActive
                        ? 'border-[#38BDF8] bg-[#1A2030] text-[#38BDF8]'
                        : 'border-transparent text-[#94A3B8] hover:border-[#2A3248] hover:text-[#F1F5F9]',
                    )}
                  >
                    <PixelIcon name={item.icon} size={14} />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          )}
        </div>

        <div className="flex items-center gap-3">
          {user && userAvatar && userTier ? (
            <>
              <Link
                href="/profile"
                className="flex items-center gap-2.5 border-2 border-[#2A3248] bg-[#131722] px-3 py-1.5 hover:border-[#38BDF8] transition-colors"
              >
                <span aria-hidden="true" className="text-sm">
                  {userAvatar.glyph}
                </span>
                <span className="hidden sm:inline text-xs font-semibold text-[#F1F5F9]">
                  {user.username}
                </span>
                <PixelBadge variant={userTier.badgeVariant}>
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
                <PixelButton variant="secondary" size="sm">
                  Entrar
                </PixelButton>
              </Link>
              <Link href="/register">
                <PixelButton variant="primary" size="sm" pixelFont>
                  Criar Conta
                </PixelButton>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
