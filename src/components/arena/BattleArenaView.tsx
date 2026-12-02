'use client';

import React, { useCallback, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { BattleFinishedEvent, Difficulty, MatchMode } from '@/types';
import { getApiMode, type BattleSocketClient } from '@/services';
import { useSession } from '@/stores/session-store';
import { useBattleSession } from '@/hooks/useBattleSession';
import { PixelButton, PixelModal } from '@/components/ui';
import { BattleHUD } from './BattleHUD';
import { ProblemPanel } from './ProblemPanel';
import { CodeEditor } from './CodeEditor';
import { TestConsole } from './TestConsole';
import { ReconnectOverlay } from './ReconnectOverlay';

export interface BattleArenaViewProps {
  matchId: string;
  socketFactory?: () => BattleSocketClient;
}

export function BattleArenaView({
  matchId,
  socketFactory,
}: BattleArenaViewProps) {
  const router = useRouter();
  const { user, pendingBattle, setPendingBattle, refreshProfile } =
    useSession();
  const [forfeitModalOpen, setForfeitModalOpen] = useState(false);

  const resolvedConfig = useMemo(() => {
    if (pendingBattle && pendingBattle.matchId === matchId) {
      return pendingBattle;
    }

    const mode: MatchMode = matchId.startsWith('private_')
      ? 'PRIVATE'
      : 'RANKED';
    let difficulty: Difficulty = 'MEDIUM';
    if (matchId.includes('easy')) difficulty = 'EASY';
    else if (matchId.includes('hard')) difficulty = 'HARD';

    return {
      matchId,
      mode,
      difficulty,
      durationMinutes: undefined,
      opponent: undefined,
    };
  }, [matchId, pendingBattle]);

  const currentUserBrief = useMemo(
    () => ({
      userId: user?.id ?? 'guest',
      username: user?.username ?? 'jogador',
      avatarId: user?.avatarId ?? ('cyber-knight' as const),
      avatarUrl: user?.avatarUrl ?? null,
      elo: user?.elo ?? 1200,
    }),
    [user?.id, user?.username, user?.avatarId, user?.avatarUrl, user?.elo],
  );

  const handleBattleFinished = useCallback(
    (event: BattleFinishedEvent) => {
      setPendingBattle(null);
      void refreshProfile();
      router.push(event.matchSummaryUrl);
    },
    [refreshProfile, router, setPendingBattle],
  );

  const session = useBattleSession({
    matchId,
    currentUser: currentUserBrief,
    mode: resolvedConfig.mode,
    difficulty: resolvedConfig.difficulty,
    durationMinutes: resolvedConfig.durationMinutes,
    opponent: resolvedConfig.opponent,
    socketFactory,
    onFinished: handleBattleFinished,
  });

  if (!user) return null;

  if (!session.battleInfo) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[#131416]">
        <span className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-[#4C7EFF]/30 border-t-[#4C7EFF]" />
        <p className="text-xs font-medium text-[#98A0AD]">
          Carregando arena 1v1...
        </p>
      </div>
    );
  }

  const publicTestCases = session.battleInfo.problem.testCases.filter(
    (tc) => tc.isPublic,
  );

  const handleConfirmForfeit = () => {
    setForfeitModalOpen(false);
    session.handleForfeit();
  };

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#131416]">
      <BattleHUD
        mode={session.battleInfo.mode}
        difficulty={session.battleInfo.difficulty}
        endsAt={session.battleInfo.endsAt}
        currentUser={currentUserBrief}
        opponent={session.opponentPlayer}
        userPassed={session.userProgress.passedTests}
        opponentPassed={session.opponentProgress.passedTests}
        totalTests={session.userProgress.totalTests}
        opponentStatus={session.opponentStatus}
        floatingEmotes={session.floatingEmotes}
        emoteCooldownUntil={session.emoteCooldownUntil}
        showMockControls={getApiMode() === 'mock'}
        isFinished={Boolean(session.finishedEvent)}
        onSendEmote={session.handleSendEmote}
        onTimeout={session.handleTimeout}
        onRequestForfeit={() => setForfeitModalOpen(true)}
        onSimulateDisconnect={() =>
          session.handleSimulateDisconnect('opponent')
        }
      />

      {/* Split-Screen Arena */}
      <main className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-12">
        {/* Left: Problem Statement */}
        <div className="min-h-0 overflow-hidden border-b border-white/[0.08] lg:col-span-5 lg:border-b-0 lg:border-r">
          <ProblemPanel problem={session.battleInfo.problem} />
        </div>

        {/* Right: Code Editor + Test Console */}
        <div className="flex min-h-0 flex-col lg:col-span-7">
          <div className="min-h-0 flex-[3]">
            <CodeEditor
              language={session.language}
              code={session.code}
              onLanguageChange={session.setLanguage}
              onCodeChange={session.handleCodeChange}
              onResetCode={session.handleResetCode}
              readOnly={Boolean(session.finishedEvent)}
            />
          </div>
          <div className="min-h-[210px] flex-[2]">
            <TestConsole
              publicTestCases={publicTestCases}
              runResult={session.runResult}
              submitResult={session.submitResult}
              isExecuting={session.isExecuting}
              disabled={Boolean(session.finishedEvent)}
              onRun={session.handleRunCode}
              onSubmit={session.handleSubmitCode}
            />
          </div>
        </div>
      </main>

      {/* Reconnect Overlay (60s window) */}
      <ReconnectOverlay
        reconnectState={session.reconnectState}
        currentUserId={currentUserBrief.userId}
        opponentName={session.opponentPlayer?.username ?? 'Oponente'}
        onSimulateReconnect={
          getApiMode() === 'mock' ? session.handleCancelDisconnect : undefined
        }
      />

      {/* Forfeit Confirmation Modal */}
      <PixelModal
        open={forfeitModalOpen}
        onClose={() => setForfeitModalOpen(false)}
        title="Desistir da partida?"
        description="Se você desistir agora, seu adversário vencerá imediatamente e você perderá ELO caso seja uma partida ranqueada."
      >
        <div className="flex justify-end gap-2.5 pt-2">
          <PixelButton
            variant="secondary"
            onClick={() => setForfeitModalOpen(false)}
          >
            Continuar lutando
          </PixelButton>
          <PixelButton
            variant="danger"
            pixelFont
            onClick={handleConfirmForfeit}
          >
            Confirmar Desistência
          </PixelButton>
        </div>
      </PixelModal>
    </div>
  );
}
