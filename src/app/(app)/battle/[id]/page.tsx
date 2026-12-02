'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import { BattleArenaView } from '@/components/arena/BattleArenaView';

export default function BattlePage() {
  const params = useParams<{ id: string }>();
  const id = typeof params?.id === 'string' ? params.id : 'ranked_medium_demo';
  return <BattleArenaView matchId={id} />;
}
