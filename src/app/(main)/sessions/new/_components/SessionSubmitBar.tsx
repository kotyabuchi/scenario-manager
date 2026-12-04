'use client';

import { useFormContext, useWatch } from 'react-hook-form';
import { Plus } from '@phosphor-icons/react/ssr';
import Link from 'next/link';

import { creationLayout } from '@/components/blocks/CreationLayout';
import { Button } from '@/components/elements/button/button';
import { ParticipantTypes } from '@/db/enum';

import type { SessionFormInput } from '../schema';

type SessionSubmitBarProps = {
  isSubmitting: boolean;
};

export const SessionSubmitBar = ({ isSubmitting }: SessionSubmitBarProps) => {
  const { control } = useFormContext<SessionFormInput>();
  const participation = useWatch({ name: 'creatorParticipantType', control });
  const { label } = ParticipantTypes[participation ?? 'KEEPER'];

  return (
    <div className={creationLayout.creationSubmitBar}>
      <p className={creationLayout.creationSubmitNote}>
        作成すると、あなたは{label}として参加します
      </p>
      <Button asChild size="md" variant="ghost" status="secondary">
        <Link href="/sessions">キャンセル</Link>
      </Button>
      <Button
        type="submit"
        size="md"
        status="primary"
        disabled={isSubmitting}
        loading={isSubmitting}
        loadingText="作成中..."
        prefix={<Plus size={18} aria-hidden="true" />}
      >
        セッションを作成
      </Button>
    </div>
  );
};
