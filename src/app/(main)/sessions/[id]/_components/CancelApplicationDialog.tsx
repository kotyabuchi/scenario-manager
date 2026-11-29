'use client';

import { useId, useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { WarningCircle, XCircle } from '@phosphor-icons/react/ssr';
import { isNil } from 'ramda';

import {
  type CancelApplicationValues,
  cancelApplicationSchema,
} from '../schema';
import * as styles from './styles';

import { markSessionListsDirty } from '@/app/(main)/sessions/listQueries';
import { Button } from '@/components/elements/button/button';
import { Modal, ModalDismissButton } from '@/components/elements/modal';

import type { Result } from '@/types/result';

export type CancelApplicationDialogProps = {
  sessionId: string;
  open: boolean;
  onOpenChange: (details: { open: boolean }) => void;
  onCancel: (
    sessionId: string,
    values: CancelApplicationValues,
  ) => Promise<Result<void>>;
};

export const CancelApplicationDialog = ({
  sessionId,
  open,
  onOpenChange,
  onCancel,
}: CancelApplicationDialogProps) => {
  const formId = useId();
  const [isPending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<string | null>(null);

  const { handleSubmit, reset } = useForm<CancelApplicationValues>({
    resolver: zodResolver(cancelApplicationSchema),
    defaultValues: {},
  });

  const handleClose = () => {
    onOpenChange({ open: false });
  };

  const handleExitComplete = () => {
    reset();
    setServerError(null);
  };

  const onSubmit = (data: CancelApplicationValues) => {
    setServerError(null);

    startTransition(async () => {
      const result = await onCancel(sessionId, data);

      if (result.success) markSessionListsDirty();
      if (!result.success) {
        setServerError(result.error?.message ?? '申請の取り消しに失敗しました');
      } else {
        reset();
        onOpenChange({ open: false });
      }
    });
  };

  const footer = (
    <>
      <ModalDismissButton onClick={handleClose} disabled={isPending}>
        戻る
      </ModalDismissButton>
      <Button
        type="submit"
        status="danger"
        disabled={isPending}
        loading={isPending}
        loadingText="取り消し中..."
        form={formId}
      >
        <XCircle size={16} />
        申請を取り消す
      </Button>
    </>
  );

  return (
    <Modal
      open={open}
      onOpenChange={(details) => {
        if (!details.open) handleClose();
      }}
      onExitComplete={handleExitComplete}
      title="参加申請を取り消す"
      footer={footer}
    >
      <form
        id={formId}
        onSubmit={handleSubmit(onSubmit)}
        className={styles.dialog_form}
      >
        <p className={styles.dialog_message}>
          このセッションへの参加申請を取り消します。取り消し後、再度申請することができます（セッションが募集中の場合）。
        </p>

        {!isNil(serverError) && (
          <div className={styles.dialog_serverError} role="alert">
            <WarningCircle size={16} weight="fill" aria-hidden="true" />
            {serverError}
          </div>
        )}
      </form>
    </Modal>
  );
};
