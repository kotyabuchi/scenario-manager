'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';

import { createSessionAction } from '../actions';
import { SessionForm } from './SessionForm';

import { markSessionListsDirty } from '@/app/(main)/sessions/_components/SessionListSession';
import { useSystemMessageActions } from '@/hooks/useSystemMessage';

import type { SystemSummary } from '../interface';
import type { SessionFormValues } from '../schema';

type SessionFormContainerProps = {
  systems: SystemSummary[];
  currentUserId: string | null;
};

export const SessionFormContainer = ({
  systems,
  currentUserId,
}: SessionFormContainerProps) => {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const { addMessage } = useSystemMessageActions();

  const handleSubmit = (data: SessionFormValues) => {
    startTransition(async () => {
      const result = await createSessionAction(data);

      if (result.success) markSessionListsDirty();
      if (!result.success) {
        addMessage('danger', result.error?.message ?? '作成に失敗しました');
      } else {
        addMessage('success', 'セッションを作成しました');
        router.push(`/sessions/${result.data.gameSessionId}`);
      }
    });
  };

  return (
    <SessionForm
      onSubmit={handleSubmit}
      isSubmitting={isPending}
      systems={systems}
      {...(currentUserId != null && { currentUserId })}
    />
  );
};
