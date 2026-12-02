'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import { MatchReviewView } from '@/components/match/MatchReviewView';

export default function MatchReviewPage() {
  const params = useParams<{ id: string }>();
  const id = typeof params?.id === 'string' ? params.id : '';
  return <MatchReviewView matchId={id} />;
}
