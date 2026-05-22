'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createRoutine } from '@/lib/repo/routines';

export default function NewRoutinePage() {
  const router = useRouter();
  useEffect(() => {
    (async () => {
      const r = await createRoutine({ name: '新しいルーティン' });
      router.replace(`/routines/edit?id=${r.id}`);
    })();
  }, [router]);
  return <p className="text-ink-muted py-10 text-center">作成中…</p>;
}
