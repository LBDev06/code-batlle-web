'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import type { LeaderboardEntry } from '@/types';
import { AVATARS, formatCountdown, getRankTier } from '@/domain';
import { getProfileService } from '@/services';
import { useSession } from '@/stores/session-store';
import { Navbar } from '@/components/layout/Navbar';
import {
  HpProgressBar,
  PixelBadge,
  PixelButton,
  PixelIcon,
  cn,
} from '@/components/ui';

type PreviewLang = 'ts' | 'py';

const PREVIEW_CODE: Record<PreviewLang, { file: string; lines: string[] }> = {
  ts: {
    file: 'solution.ts',
    lines: [
      'function isValidBrackets(s: string): boolean {',
      '  const stack: string[] = [];',
      "  const pairs: Record<string, string> = { ')': '(', ']': '[', '}': '{' };",
      '  for (const ch of s) {',
      '    if (pairs[ch]) {',
      '      if (stack.pop() !== pairs[ch]) return false;',
      '    } else stack.push(ch);',
      '  }',
      '  return stack.length === 0;',
      '}',
    ],
  },
  py: {
    file: 'solution.py',
    lines: [
      'def is_valid_brackets(s: str) -> bool:',
      '    stack: list[str] = []',
      "    pairs = {')': '(', ']': '[', '}': '{'}",
      '    for ch in s:',
      '        if ch in pairs:',
      '            if not stack or stack.pop() != pairs[ch]:',
      '                return False',
      '        else:',
      '            stack.append(ch)',
      '    return len(stack) == 0',
    ],
  },
};

export default function LandingPage() {
  const { user } = useSession();
  const [topPlayers, setTopPlayers] = useState<LeaderboardEntry[]>([]);
  const [previewLang, setPreviewLang] = useState<PreviewLang>('ts');
  const [passedCount, setPassedCount] = useState(6);
  const [isTesting, setIsTesting] = useState(false);
  const [demoSeconds, setDemoSeconds] = useState(702);
  const [lastEmote, setLastEmote] = useState<string | null>(null);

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

  useEffect(() => {
    const interval = setInterval(() => {
      setDemoSeconds((prev) => (prev > 60 ? prev - 1 : 702));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleRunDemo = () => {
    if (isTesting) return;
    setIsTesting(true);
    setTimeout(() => {
      setPassedCount((prev) => (prev >= 8 ? 6 : 8));
      setIsTesting(false);
    }, 420);
  };

  const handleDemoEmote = (symbol: string) => {
    setLastEmote(symbol);
    setTimeout(() => {
      setLastEmote((current) => (current === symbol ? null : current));
    }, 1800);
  };

  const activeSnippet = PREVIEW_CODE[previewLang];
  const isAllPassed = passedCount === 8;

  return (
    <div className="studio-ambient-bg min-h-screen flex flex-col">
      <Navbar />

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-24 px-4 py-14 sm:px-6 lg:py-20">
        {/* Hero Section */}
        <section className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="space-y-7 lg:col-span-5">
            <div className="animate-reveal inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1 text-xs text-[#98A0AD]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#2ECC8F] animate-soft-breathe" />
              <span>JavaScript, TypeScript e Python</span>
            </div>

            <h1 className="animate-reveal-delay-1 font-display text-4xl font-semibold leading-[1.06] tracking-[-0.035em] text-[#F0F2F5] sm:text-5xl lg:text-[54px]">
              Duelos de algoritmos em tempo real.
            </h1>

            <p className="animate-reveal-delay-2 max-w-md text-base leading-relaxed text-[#98A0AD]">
              Resolva desafios frente a frente com outro desenvolvedor,
              acompanhe o avanço nos casos de teste em tempo real e compare as
              duas soluções lado a lado ao final da partida.
            </p>

            <div className="animate-reveal-delay-2 flex flex-wrap items-center gap-3 pt-1">
              <Link href={user ? '/lobby' : '/register'}>
                <PixelButton variant="primary" size="lg" pixelFont>
                  <PixelIcon name="swords" size={16} />
                  {user ? 'Abrir o lobby' : 'Começar a duelar'}
                </PixelButton>
              </Link>
              <Link href={user ? '/leaderboard' : '/login'}>
                <PixelButton variant="secondary" size="lg">
                  {user ? 'Ver ranking' : 'Já tenho conta'}
                </PixelButton>
              </Link>
            </div>

            <dl className="animate-reveal-delay-3 grid grid-cols-3 gap-6 border-t border-white/[0.08] pt-6">
              <div>
                <dt className="text-xs text-[#666F7D]">Duração ranqueada</dt>
                <dd className="mt-1 font-mono text-sm font-medium text-[#F0F2F5] tabular-nums">
                  15, 25 ou 40 min
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#666F7D]">Modos</dt>
                <dd className="mt-1 font-mono text-sm font-medium text-[#F0F2F5]">
                  Fila ELO e privadas
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#666F7D]">Pós-partida</dt>
                <dd className="mt-1 font-mono text-sm font-medium text-[#F0F2F5]">
                  Diff lado a lado
                </dd>
              </div>
            </dl>
          </div>

          {/* Interactive Live Arena Showcase (Centerpiece) */}
          <div className="animate-reveal-delay-2 lg:col-span-7">
            <div className="relative overflow-hidden rounded-2xl border border-white/[0.1] bg-[#181A1F] shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_32px_70px_-28px_rgba(0,0,0,0.8)]">
              {/* Floating demo emote */}
              {lastEmote && (
                <div className="animate-emote-float pointer-events-none absolute right-5 top-14 z-20 flex items-center gap-1.5 rounded-full border border-[#4C7EFF]/40 bg-[#1F232C]/95 px-3 py-1 text-xs text-[#F0F2F5] shadow-lg backdrop-blur-md">
                  <span>{lastEmote}</span>
                  <span className="text-[#98A0AD]">pixel_dev</span>
                </div>
              )}

              {/* Window Top Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] bg-[#1E2127] px-5 py-3">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    <span className="h-2.5 w-2.5 rounded-full bg-white/[0.14]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-white/[0.14]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-white/[0.14]" />
                  </div>
                  <span className="text-xs font-medium text-[#98A0AD]">
                    Parênteses Balanceados
                  </span>
                  <PixelBadge variant="amber">Médio</PixelBadge>
                </div>

                <div className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.09] bg-[#131416] px-3 py-1 font-mono text-xs font-medium text-[#F0F2F5] tabular-nums">
                  <PixelIcon name="clock" size={12} className="text-[#7CA3FF]" />
                  <span>{formatCountdown(demoSeconds)}</span>
                </div>
              </div>

              <div className="space-y-4 p-5">
                {/* Players Duel Telemetry */}
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-white/[0.07] bg-[#131416] p-3.5">
                    <div className="mb-2.5 flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-[#F0F2F5]">
                        pixel_dev
                      </span>
                      <PixelBadge variant={isAllPassed ? 'emerald' : 'cyan'}>
                        {isAllPassed ? 'Aprovado' : 'Editando'}
                      </PixelBadge>
                    </div>
                    <HpProgressBar
                      passed={passedCount}
                      total={8}
                      label="Casos de teste"
                      tone="cyan"
                      compact
                    />
                  </div>

                  <div className="rounded-xl border border-white/[0.07] bg-[#131416] p-3.5">
                    <div className="mb-2.5 flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-[#F0F2F5]">
                        byte_ninja
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#A47CF3]/25 bg-[#A47CF3]/12 px-2.5 py-0.5 text-xs font-medium text-[#BEA0F9]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#A47CF3] animate-soft-breathe" />
                        Digitando
                      </span>
                    </div>
                    <HpProgressBar
                      passed={5}
                      total={8}
                      label="Casos de teste"
                      tone="purple"
                      compact
                    />
                  </div>
                </div>

                {/* Code Editor Surface */}
                <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#111215]">
                  <div className="flex items-center justify-between border-b border-white/[0.06] bg-[#16181D] px-4 py-2">
                    <div className="flex items-center gap-1">
                      {(['ts', 'py'] as const).map((langKey) => (
                        <button
                          key={langKey}
                          type="button"
                          onClick={() => setPreviewLang(langKey)}
                          className={cn(
                            'rounded-md px-2.5 py-1 font-mono text-[11px] transition-colors cursor-pointer',
                            previewLang === langKey
                              ? 'bg-white/[0.09] text-[#F0F2F5]'
                              : 'text-[#666F7D] hover:text-[#98A0AD]',
                          )}
                        >
                          {PREVIEW_CODE[langKey].file}
                        </button>
                      ))}
                    </div>

                    <span
                      className={cn(
                        'font-mono text-[11px] tabular-nums transition-colors duration-300',
                        isAllPassed ? 'text-[#48DCA3]' : 'text-[#98A0AD]',
                      )}
                    >
                      {passedCount}/8 testes aprovados
                    </span>
                  </div>

                  <pre className="overflow-x-auto px-4 py-3.5 font-mono text-xs leading-6 text-[#DCE1EA]">
                    <code>
                      {activeSnippet.lines.map((line, index) => (
                        <div key={index} className="flex gap-4">
                          <span
                            aria-hidden="true"
                            className="w-4 shrink-0 select-none text-right text-[#4B5260] tabular-nums"
                          >
                            {index + 1}
                          </span>
                          <span className="whitespace-pre">{line}</span>
                        </div>
                      ))}
                    </code>
                  </pre>
                </div>

                {/* Interactive Preview Footer */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-0.5">
                  <div className="flex items-center gap-1.5">
                    {['GG', '🔥', '👏'].map((symbol) => (
                      <button
                        key={symbol}
                        type="button"
                        onClick={() => handleDemoEmote(symbol)}
                        className="rounded-lg border border-white/[0.08] bg-[#131416] px-2.5 py-1 text-xs text-[#98A0AD] transition-all duration-150 hover:border-white/[0.18] hover:text-[#F0F2F5] active:scale-95 cursor-pointer"
                      >
                        {symbol}
                      </button>
                    ))}
                    <span className="ml-1 text-xs text-[#666F7D]">
                      Reações ao vivo
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs text-[#48DCA3] tabular-nums">
                      {isTesting ? 'Executando...' : '21 ms'}
                    </span>
                    <PixelButton
                      variant={isAllPassed ? 'emerald' : 'secondary'}
                      size="sm"
                      onClick={handleRunDemo}
                    >
                      <PixelIcon
                        name={isAllPassed ? 'check' : 'play'}
                        size={12}
                      />
                      {isAllPassed ? 'Todos aprovados' : 'Testar solução'}
                    </PixelButton>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How it works — Open Editorial Sequence (No boxed SaaS cards) */}
        <section className="border-t border-white/[0.08] pt-14">
          <div className="mb-10 max-w-lg">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-[#F0F2F5] sm:text-3xl">
              Do pareamento à revisão em três etapas
            </h2>
          </div>

          <div className="grid gap-10 md:grid-cols-3 md:gap-8">
            <div className="space-y-3 border-t border-[#4C7EFF]/40 pt-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-[#7CA3FF]">01</span>
                <PixelIcon name="bolt" size={16} className="text-[#7CA3FF]" />
              </div>
              <h3 className="font-display text-lg font-semibold tracking-tight text-[#F0F2F5]">
                Fila ranqueada ou sala privada
              </h3>
              <p className="text-sm leading-relaxed text-[#98A0AD]">
                Dispute ELO com tempo padronizado por dificuldade ou abra uma
                sala amistosa com duração customizada para desafiar amigos.
              </p>
            </div>

            <div className="space-y-3 border-t border-[#2ECC8F]/40 pt-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-[#48DCA3]">02</span>
                <PixelIcon name="code" size={16} className="text-[#48DCA3]" />
              </div>
              <h3 className="font-display text-lg font-semibold tracking-tight text-[#F0F2F5]">
                Editor Monaco e suíte de testes
              </h3>
              <p className="text-sm leading-relaxed text-[#98A0AD]">
                Escreva em JavaScript, TypeScript ou Python com execução rápida
                de exemplos públicos e validação completa nos casos ocultos.
              </p>
            </div>

            <div className="space-y-3 border-t border-[#A47CF3]/40 pt-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-[#BEA0F9]">03</span>
                <PixelIcon name="trophy" size={16} className="text-[#BEA0F9]" />
              </div>
              <h3 className="font-display text-lg font-semibold tracking-tight text-[#F0F2F5]">
                Revisão lado a lado e evolução
              </h3>
              <p className="text-sm leading-relaxed text-[#98A0AD]">
                Compare sua solução com a do adversário ao encerrar o duelo,
                estude abordagens diferentes e acompanhe seu avanço no ranking.
              </p>
            </div>
          </div>
        </section>

        {/* Top Leaderboard Preview */}
        <section className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-semibold tracking-tight text-[#F0F2F5]">
                Melhores competidores
              </h2>
              <p className="mt-1 text-sm text-[#98A0AD]">
                Classificação atualizada pelas partidas ranqueadas 1v1.
              </p>
            </div>
            <Link
              href={user ? '/leaderboard' : '/login'}
              className="inline-flex items-center gap-1 text-sm font-medium text-[#7CA3FF] transition-colors hover:text-[#A3BFFF]"
            >
              <span>Ver ranking completo</span>
              <PixelIcon name="chevron-right" size={15} />
            </Link>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-white/[0.08] bg-[#1A1C20]">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/[0.07] text-xs font-medium text-[#666F7D]">
                  <th className="px-5 py-3.5 font-medium">Posição</th>
                  <th className="px-5 py-3.5 font-medium">Jogador</th>
                  <th className="px-5 py-3.5 font-medium">Faixa</th>
                  <th className="px-5 py-3.5 text-right font-medium">
                    Vitórias
                  </th>
                  <th className="px-5 py-3.5 text-right font-medium">
                    Aproveitamento
                  </th>
                  <th className="px-5 py-3.5 text-right font-medium">ELO</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {topPlayers.map((player) => {
                  const tier = getRankTier(player.elo);
                  const avatar =
                    AVATARS.find((a) => a.id === player.avatarId) ?? AVATARS[0]!;
                  return (
                    <tr
                      key={player.userId}
                      className="transition-colors duration-150 hover:bg-white/[0.03]"
                    >
                      <td className="px-5 py-3.5 font-mono text-xs font-medium tabular-nums">
                        <span
                          className={cn(
                            player.rank === 1
                              ? 'text-[#F3C873]'
                              : player.rank <= 3
                                ? 'text-[#7CA3FF]'
                                : 'text-[#666F7D]',
                          )}
                        >
                          #{player.rank}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 font-medium text-[#F0F2F5]">
                        <span className="mr-2.5" aria-hidden="true">
                          {avatar.glyph}
                        </span>
                        {player.username}
                      </td>
                      <td className="px-5 py-3.5">
                        <PixelBadge variant={tier.badgeVariant}>
                          {tier.label}
                        </PixelBadge>
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono text-xs text-[#98A0AD] tabular-nums">
                        <span className="text-[#48DCA3]">{player.wins}V</span> /{' '}
                        {player.losses}D
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono text-xs text-[#98A0AD] tabular-nums">
                        {player.winRate}%
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono text-sm font-semibold text-[#F0F2F5] tabular-nums">
                        {player.elo}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/[0.07] py-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 text-xs text-[#666F7D] sm:px-6">
          <span className="font-display font-medium text-[#98A0AD]">
            Code Battle
          </span>
          <span>Duelos 1v1 de programação em tempo real</span>
        </div>
      </footer>
    </div>
  );
}
