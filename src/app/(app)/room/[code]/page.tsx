'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import { PrivateRoomView } from '@/components/lobby/PrivateRoomView';

export default function PrivateRoomPage() {
  const params = useParams<{ code: string }>();
  const code = typeof params?.code === 'string' ? params.code : '';
  return <PrivateRoomView code={code} />;
}
