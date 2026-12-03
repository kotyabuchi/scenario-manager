import { useRef, useState } from 'react';
import { fn } from 'storybook/test';

import { ModalDismissButton } from './ModalDismissButton';
import { Modal } from './modal';

import { Button } from '@/components/elements/button/button';
import { Input } from '@/components/elements/input';

import type { Meta, StoryObj } from '@storybook/react';
import type { ComponentProps, ReactNode } from 'react';

type StoryArgs = ComponentProps<typeof Modal> & {
  renderFooter?: (onClose: () => void) => ReactNode;
};

const meta = {
  title: 'UI/Modal',
  component: Modal,
  tags: ['autodocs'],
  args: {
    open: false,
    onOpenChange: fn(),
    title: 'シナリオ名を編集',
    children: (
      <>
        <label htmlFor="modal-story-name">シナリオ名</label>
        <Input id="modal-story-name" defaultValue="霧の向こうの灯台" />
      </>
    ),
  },
  render: function Render({ renderFooter, ...args }) {
    const [open, setOpen] = useState(args.open);

    return (
      <Modal
        {...args}
        open={open}
        onOpenChange={(details) => {
          setOpen(details.open);
          args.onOpenChange(details);
        }}
        trigger={<Button>モーダルを開く</Button>}
        footer={renderFooter?.(() => setOpen(false)) ?? args.footer}
      />
    );
  },
} satisfies Meta<StoryArgs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    renderFooter: (onClose) => (
      <>
        <ModalDismissButton onClick={onClose}>キャンセル</ModalDismissButton>
        <Button size="md" onClick={onClose}>
          保存する
        </Button>
      </>
    ),
  },
};

export const Help: Story = {
  args: {
    title: '検索の書き方',
    size: 'md',
    closeOnInteractOutside: true,
    initialFocus: 'close',
    description: 'キーワードを入力すると、シナリオ名から探せます。',
    children: (
      <p>複数のキーワードを空白で区切ると、すべてを含む名前に絞り込めます。</p>
    ),
  },
};

export const WithFooter: Story = {
  args: {
    role: 'alertdialog',
    title: 'フィードバックを削除しますか？',
    description: 'この投稿と関連する投票・コメントを削除します。',
    showCloseButton: false,
    size: 'sm',
    children: null,
  },
  render: function Render({ renderFooter: _renderFooter, ...args }) {
    const [open, setOpen] = useState(args.open);
    const cancelRef = useRef<HTMLButtonElement>(null);

    return (
      <Modal
        {...args}
        open={open}
        onOpenChange={(details) => {
          setOpen(details.open);
          args.onOpenChange(details);
        }}
        trigger={<Button>削除の確認を開く</Button>}
        initialFocus={() => cancelRef.current}
        footer={
          <>
            <Button
              ref={cancelRef}
              variant="subtle"
              status="secondary"
              size="md"
              onClick={() => setOpen(false)}
            >
              キャンセル
            </Button>
            <Button status="danger" size="md" onClick={() => setOpen(false)}>
              削除する
            </Button>
          </>
        }
      />
    );
  },
};

export const WithAlert: Story = {
  args: {
    ...Default.args,
    alert: 'シナリオ名を保存できませんでした。もう一度お試しください。',
  },
};

const sections = Array.from({ length: 24 }, (_, index) => `第${index + 1}条`);

export const LongContent: Story = {
  args: {
    title: '利用規約',
    children: sections.map((section) => (
      <p key={section}>
        {section}
        　セッションを募集するときは、参加条件を募集ページに記載してください。
        参加者が内容を確認できるよう、日程や参加枠の変更も募集ページでお知らせください。
      </p>
    )),
    renderFooter: (onClose) => (
      <Button size="md" onClick={onClose}>
        確認しました
      </Button>
    ),
  },
};

export const MobileSheet: Story = {
  globals: { viewport: { value: 'smartphone390', isRotated: false } },
  args: {
    ...Default.args,
    mobileSheet: true,
  },
};
