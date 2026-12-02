'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import type { LeaderboardEntry } from '@/types';
import { AVATARS, getRankTier } from '@/domain';
import { getProfileService } from '@/services';
import { useSession } from '@/stores/session-store';
import { Navbar } from '@/components/layout/Navbar';
import {
  HpProgressBar,
  PixelBadge,
  PixelButton,
  PixelCard,
  PixelIcon,
} from '@/components/ui';

export default function LandingPage() {
  const { user } = useSession();
  const [topPlayers, setTopPlayers] = useState<LeaderboardEntry[]>([]);

  useEffect(() => {
    let mounted = true;
    async function loadTop() {
      const response = await getProfileService().getLeaderboard(1, 5, user?.id);
      if (mounted) setTopPlayers(response.items);
    }
    void loadTop();
    return () => {
      mounted = false;
    };
  }, [user?.id]);

  return (
    <div className="min-h-screen bg-[#0B0D14] pixel-grid-bg flex flex-col">
      <Navbar />

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-16 px-4 py-12 sm:px-6 lg:py-16">
        {/* Hero Section */}
        <section className="grid items-center gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-6">
            <div className="flex flex-wrap items-center gap-2">
              <PixelBadge variant="cyan">DUELOS 1V1 EM TEMPO REAL</PixelBadge>
              <PixelBadge variant="emerald">JS • TS • PYTHON</PixelBadge>
            </div>

            <h1 className="font-pixel text-3xl leading-tight tracking-wide text-[#F1F5F9] sm:text-4xl lg:text-[42px]">
              CODIFIQUE MAIS RÁPIDO.{' '}
              <span className="text-[#38BDF8]">DOMINE A ARENA.</span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-[#94A3B8]">
              Enfrente outros desenvolvedores em partidas competitivas de
              algoritmos em tempo real. Acompanhe o progresso do adversário com
              barras estilo HP, suba no ranking global de ELO e compare soluções
              lado a lado ao fim de cada duelo.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link href={user ? '/lobby' : '/register'}>
                <PixelButton variant="primary" size="lg" pixelFont>
                  <PixelIcon name="swords" size={18} />
                  {user ? 'Ir para o Lobby' : 'Começar a Duelar'}
                </PixelButton>
              </Link>
              <Link href={user ? '/leaderboard' : '/login'}>
                <PixelButton variant="secondary" size="lg">
                  <PixelIcon name="trophy" size={18} />
                  {user ? 'Ranking Global' : 'Já tenho conta'}
                </PixelButton>
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-4 border-t border-[#2A3248]">
              <div>
                <p className="font-pixel text-lg text-[#4ADE80]">15 / 25 / 40m</p>
                <p className="text-xs text-[#94A3B8]">Ranqueada por nível</p>
              </div>
              <div>
                <p className="font-pixel text-lg text-[#38BDF8]">1v1 LIVE</p>
                <p className="text-xs text-[#94A3B8]">Salas privadas e fila</p>
              </div>
              <div>
                <p className="font-pixel text-lg text-[#C084FC]">DIFF 2X</p>
                <p className="text-xs text-[#94A3B8]">Revisão lado a lado</p>
              </div>
            </div>
          </div>

          {/* Visual Mockup Preview of Arena HUD */}
          <div className="lg:col-span-6">
            <PixelCard variant="highlight" noPadding className="overflow-hidden">
              <div className="flex items-center justify-between border-b-2 border-[#2A3248] bg-[#1A2030] px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 bg-[#EF4444]" />
                  <span className="h-2.5 w-2.5 bg-[#F59E0B]" />
                  <span className="h-2.5 w-2.5 bg-[#22C55E]" />
                  <span className="ml-2 font-pixel text-[11px] text-[#94A3B8]">
                    ARENA 1V1 // MÉDIO
                  </span>
                </div>
                <PixelBadge variant="amber">11:42</PixelBadge>
              </div>

              <div className="space-y-4 p-5">
                <div className="grid grid-cols-2 gap-4">
                  <div className="border border-[#2A3248] bg-[#0B0D14] p-3">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#38BDF8]">
                        ⚔️ pixel_dev
                      </span>
                      <PixelBadge variant="emerald">ATIVO</PixelBadge>
                    </div>
                    <HpProgressBar
                      passed={6}
                      total={8}
                      label="Testes"
                      tone="cyan"
                      compact
                    />
                  </div>

                  <div className="border border-[#2A3248] bg-[#0B0D14] p-3">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#C084FC]">
                        👾 byte_ninja
                      </span>
                      <PixelBadge variant="purple">DIGITANDO...</PixelBadge>
                    </div>
                    <HpProgressBar
                      passed={5}
                      total={8}
                      label="Testes"
                      tone="purple"
                      compact
                    />
                  </div>
                </div>

                <div className="border-2 border-[#2A3248] bg-[#0B0D14] p-4 font-mono text-xs leading-relaxed">
                  <div className="mb-2 flex items-center justify-between text-[11px] text-[#64748B]">
                    <span>solution.ts — Parênteses Balanceados</span>
                    <span className="text-[#4ADE80]">● 6/8 testes aprovados</span>
                  </div>
                  <pre className="overflow-x-auto text-[#F1F5F9]">
                    <code>{`function isValidBrackets(s: string): boolean {
  const stack: string[] = [];
  const pairs: Record<string, string> = { ')': '(', ']': '[', '}': '{' };
  for (const ch of s) {
    if (pairs[ch]) {
      if (stack.pop() !== pairs[ch]) return false;
    } else stack.push(ch);
  }
  return stack.length === 0;
}`}</code>
                  </pre>
                </div>

                <div className="flex items-center justify-between text-xs text-[#94A3B8]">
                  <span className="flex items-center gap-1.5">
                    <span className="inline-block border border-[#2A3248] bg-[#1A2030] px-2 py-0.5 font-pixel text-[10px] text-[#F1F5F9]">
                      GG
                    </span>
                    <span className="inline-block border border-[#2A3248] bg-[#1A2030] px-2 py-0.5 text-[11px]">
                      🔥
                    </span>
                    Emotes rápidos em tempo real
                  </span>
                  <span className="font-mono text-[#4ADE80]">21ms runtime</span>
                </div>
              </div>
            </PixelCard>
          </div>
        </section>

        {/* How it works */}
        <section className="grid gap-4 md:grid-cols-3">
          <PixelCard>
            <PixelIcon name="bolt" size={22} className="mb-3 text-[#38BDF8]" />
            <h2 className="font-pixel text-sm text-[#F1F5F9]">
              1. FILA RÁPIDA OU SALA PRIVADA
            </h2>
            <p className="mt-2 text-sm text-[#94A3B8]">
              Entre na fila ranqueada (15m, 25m ou 40m) para valer ELO ou crie
              uma sala privada com tempo customizado para desafiar amigos.
            </p>
          </PixelCard>

          <PixelCard>
            <PixelIcon name="code" size={22} className="mb-3 text-[#4ADE80]" />
            <h2 className="font-pixel text-sm text-[#F1F5F9]">
              2. EDITOR MONACO + SUÍTE DE TESTES
            </h2>
            <p className="mt-2 text-sm text-[#94A3B8]">
              Programe em JavaScript, TypeScript ou Python com execução rápida
              de casos públicos e validação completa em casos ocultos.
            </p>
          </PixelCard>

          <PixelCard>
            <PixelIcon name="trophy" size={22} className="mb-3 text-[#C084FC]" />
            <h2 className="font-pixel text-sm text-[#F1F5F9]">
              3. COMPARE E EVOLUA NO ELO
            </h2>
            <p className="mt-2 text-sm text-[#94A3B8]">
              Ao final da partida, analise as duas soluções lado a lado, acompanhe
              seu histórico e escale até o rank Mestre Pixel.
            </p>
          </PixelCard>
        </section>

        {/* Leaderboard Preview */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <PixelBadge variant="purple" className="mb-2">
                TOP RANKING GLOBAL
              </PixelBadge>
              <h2 className="font-pixel text-xl text-[#F1F5F9]">
                MELHORES COMPETIDORES
              </h2>
            </div>
            <Link
              href={user ? '/leaderboard' : '/login'}
              className="text-xs font-semibold uppercase tracking-wider text-[#38BDF8] hover:underline"
            >
              Ver ranking completo →
            </Link>
          </div>

          <PixelCard noPadding className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b-2 border-[#2A3248] bg-[#1A2030] font-pixel text-[11px] uppercase text-[#94A3B8]">
                  <th className="px-4 py-3">#</th>
                  <th className="px-4 py-3">Jogador</th>
                  <th className="px-4 py-3">Rank</th>
                  <th className="px-4 py-3 text-right">Vitórias</th>
                  <th className="px-4 py-3 text-right">Win Rate</th>
                  <th className="px-4 py-3 text-right">ELO</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2A3248]">
                {topPlayers.map((player) => {
                  const tier = getRankTier(player.elo);
                  const avatar =
                    AVATARS.find((a) => a.id === player.avatarId) ?? AVATARS[0]!;
                  return (
                    <tr
                      key={player.userId}
                      className="hover:bg-[#1A2030]/60 transition-colors"
                    >
                      <td className="px-4 py-3 font-pixel text-xs text-[#F59E0B]">
                        #{player.rank}
                      </td>
                      <td className="px-4 py-3 font-semibold text-[#F1F5F9]">
                        <span className="mr-2" aria-hidden="true">
                          {avatar.glyph}
                        </span>
                        {player.username}
                      </td>
                      <td className="px-4 py-3">
                        <PixelBadge variant={tier.badgeVariant}>
                          {tier.label}
                        </PixelBadge>
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-[#4ADE80]">
                        {player.wins}V / {player.losses}D
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-[#94A3B8]">
                        {player.winRate}%
                      </td>
                      <td className="px-4 py-3 text-right font-pixel text-sm text-[#38BDF8]">
                        {player.elo}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </PixelCard>
        </section>
      </main>

      <footer className="border-t-2 border-[#2A3248] bg-[#0B0D14] py-6 text-center text-xs text-[#64748B]">
        Code Battle Web — Duelos 1v1 de programação em tempo real.
      </footer>
    </div>
  );
}
