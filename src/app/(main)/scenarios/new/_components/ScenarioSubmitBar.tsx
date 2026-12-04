'use client';

import { useId } from 'react';
import { Check } from '@phosphor-icons/react/ssr';
import Link from 'next/link';

import * as styles from './styles';

import { Button } from '@/components/elements/button/button';

type ScenarioSubmitBarProps = {
  missingFields: string[];
  isSubmitted: boolean;
  isSubmitting: boolean;
};

export const ScenarioSubmitBar = ({
  missingFields,
  isSubmitted,
  isSubmitting,
}: ScenarioSubmitBarProps) => {
  const noteId = useId();
  const hasMissingFields = missingFields.length > 0;

  return (
    <div className={styles.submitBar}>
      <output
        id={noteId}
        className={styles.submitNote}
        aria-live={isSubmitted ? 'polite' : 'off'}
        data-invalid={isSubmitted && hasMissingFields ? true : undefined}
      >
        {hasMissingFields
          ? `${missingFields.join('・')}を入力してください`
          : '必須項目はすべて入力済みです'}
      </output>
      <Button asChild size="md" variant="ghost" status="secondary">
        <Link href="/scenarios">キャンセル</Link>
      </Button>
      <Button
        type="submit"
        size="md"
        status="primary"
        aria-disabled={hasMissingFields || undefined}
        aria-describedby={hasMissingFields ? noteId : undefined}
        disabled={isSubmitting}
        loading={isSubmitting}
        loadingText="登録中..."
        prefix={<Check size={18} aria-hidden="true" />}
      >
        登録する
      </Button>
    </div>
  );
};
