'use client';

import * as styles from '../styles';

import { Button } from '@/components/elements/button/button';
import { Modal, ModalDismissButton } from '@/components/elements/modal';

type RejectApplicationDialogProps = {
  open: boolean;
  applicantName: string;
  onOpenChange: (details: { open: boolean }) => void;
  onConfirm: () => void;
};

/** 取り消せない拒否の前に、申請者の名前を示して確かめる。 */
export const RejectApplicationDialog = ({
  open,
  applicantName,
  onOpenChange,
  onConfirm,
}: RejectApplicationDialogProps) => (
  <Modal
    open={open}
    onOpenChange={onOpenChange}
    size="sm"
    title={`${applicantName}さんの申請を拒否しますか？`}
    footer={
      <>
        <ModalDismissButton onClick={() => onOpenChange({ open: false })}>
          やめる
        </ModalDismissButton>
        <Button type="button" status="danger" onClick={onConfirm}>
          拒否する
        </Button>
      </>
    }
  >
    <p className={styles.rejectDialog_description}>
      拒否したあとで取り消すことはできません。
    </p>
  </Modal>
);
