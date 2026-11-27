import { useState } from 'react';
import { expect, userEvent, within } from '@storybook/test';

import { getScenarioDetailSections } from '../../sections';
import { reviewFixtures, scenarioFixture, sessionFixtures } from './fixtures';
import {
  ScenarioDetailPanel,
  type ScenarioDetailPanelProps,
} from './ScenarioDetailPanel';

import { AuthPromptDialog } from '@/components/blocks/AuthPrompt';
import { AuthPromptContext } from '@/components/blocks/AuthPrompt/authPromptContext';

import type { Meta, StoryObj } from '@storybook/react';
import type { AuthPromptRequest } from '@/components/blocks/AuthPrompt/authPromptContext';
import type { ScenarioDetail, VideoLinkWithSession } from '../../interface';

const mockScenario = {
  ...scenarioFixture,
  scenarioId: 'scn_01',
  name: '海辺の町の怪奇譚',
  author: '名無しのGM',
  description:
    '潮風が運ぶ不穏な噂。閉ざされた港町で起きる連続失踪事件を追う、現代日本クローズドシナリオ。',
  scenarioImageUrl: '/storybook/scenario-umibe.jpg',
  distributeUrl: null,
  sourceType: 'manual',
  minPlayer: 3,
  maxPlayer: 4,
  minPlaytime: 240,
  maxPlaytime: 360,
  handoutType: 'SECRET',
  tags: [
    { tagId: 't1', name: 'クローズド', color: 'oklch(0.65 0.15 25)' },
    { tagId: 't2', name: '現代日本', color: 'oklch(0.65 0.13 250)' },
    { tagId: 't3', name: 'ホラー', color: 'oklch(0.62 0.14 310)' },
  ].map((tag) => ({
    ...tag,
    createdAt: scenarioFixture.createdAt,
    updatedAt: scenarioFixture.updatedAt,
  })),
  avgRating: 4.3,
  reviewCount: 12,
} satisfies ScenarioDetail;

const mockVideos = [
  {
    videoLinkId: 'v1',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    spoiler: false,
    session: { gameSessionId: 'gs_02' },
    user: { userId: 'u2', nickname: 'もふもふ' },
  },
  {
    videoLinkId: 'v2',
    videoUrl: 'https://www.youtube.com/watch?v=oHg5SJYRHA0',
    spoiler: true,
    session: { gameSessionId: 'gs_02' },
    user: { userId: 'u1', nickname: 'はるか' },
  },
  // ネタバレ動画を複数にして、個別表示と一括Switchの同期挙動を確認できるようにする
  {
    videoLinkId: 'v3',
    videoUrl: 'https://www.youtube.com/watch?v=jNQXAC9IVRw',
    spoiler: true,
    session: { gameSessionId: 'gs_02' },
    user: { userId: 'u3', nickname: 'レン' },
  },
] as unknown as VideoLinkWithSession[];

/**
 * お気に入り状態をストーリー内で保持するラッパー。
 * useOptimistic は遷移完了後に props 値へ戻るため、
 * 静的 args のままだとトグルが定着しない（本番では revalidate で props が更新される）
 */
const InteractivePanel = (args: ScenarioDetailPanelProps) => {
  const [isFavorite, setIsFavorite] = useState(args.isFavorite);
  const [isPlayed, setIsPlayed] = useState(args.isPlayed);
  return (
    <ScenarioDetailPanel
      {...args}
      sections={getScenarioDetailSections(args.scenario)}
      isFavorite={isFavorite}
      isPlayed={isPlayed}
      onToggleFavorite={async () => {
        await args.onToggleFavorite();
        setIsFavorite((prev) => !prev);
      }}
      onTogglePlayed={async () => {
        await args.onTogglePlayed();
        setIsPlayed((prev) => !prev);
      }}
    />
  );
};

const meta = {
  title: 'Pages/Scenarios/詳細/Components/ScenarioDetailPanel',
  component: ScenarioDetailPanel,
  tags: ['autodocs'],
  render: (args) => <InteractivePanel {...args} />,
  parameters: {
    layout: 'fullscreen',
    nextjs: { appDirectory: true },
  },
  args: {
    scenario: mockScenario,
    sections: getScenarioDetailSections(mockScenario),
    nextSession: sessionFixtures[0] ?? null,
    playedCount: 32,
    now: '2026-12-01T00:00:00.000Z',
    onTogglePlayed: async () => {},
    sessions: sessionFixtures,
    videos: mockVideos,
    reviews: reviewFixtures,
    reviewTotalCount: reviewFixtures.length,
    isFavorite: false,
    isPlayed: false,
    isLoggedIn: true,
    onToggleFavorite: async () => {},
  },
} satisfies Meta<typeof ScenarioDetailPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * 広いペイン
 */
export const Default: Story = {
  decorators: [
    (Story) => (
      <div
        style={{
          // モック画像の背景実測値（現行 canvas トークンより緑みが強い）
          background: '#f5f9f1',
          padding: 24,
          width: 1100,
          maxWidth: '100%',
        }}
      >
        <Story />
      </div>
    ),
  ],
};

/**
 * 狭いペイン（1カラム）
 */
export const NarrowPane: Story = {
  decorators: [
    (Story) => (
      <div
        style={{
          // モック画像の背景実測値（現行 canvas トークンより緑みが強い）
          background: '#f5f9f1',
          padding: 24,
          width: 600,
          maxWidth: '100%',
        }}
      >
        <Story />
      </div>
    ),
  ],
};

/**
 * 単独ページ表示（直URL・リロード・狭い画面）
 */
export const PageVariant: Story = {
  args: {
    variant: 'page',
  },
  decorators: [
    (Story) => (
      <div
        style={{
          background: '#f5f9f1',
          padding: 24,
          width: 1100,
          maxWidth: '100%',
        }}
      >
        <Story />
      </div>
    ),
  ],
};

/** 320px幅で目次と主要アクションを確認する。 */
export const MobilePage: Story = {
  ...PageVariant,
  parameters: {
    viewport: {
      options: {
        smallMobile: {
          name: 'Small mobile (320px)',
          styles: { width: '320px', height: '740px' },
          type: 'mobile',
        },
      },
    },
  },
  globals: { viewport: { value: 'smallMobile', isRotated: false } },
};

/**
 * 関連データなし（各セクションの空状態）
 */
export const Empty: Story = {
  args: {
    sessions: [],
    nextSession: null,
    videos: [],
    reviews: [],
    reviewTotalCount: 0,
  },
  decorators: [
    (Story) => (
      <div
        style={{
          // モック画像の背景実測値（現行 canvas トークンより緑みが強い）
          background: '#f5f9f1',
          padding: 24,
          width: 1100,
          maxWidth: '100%',
        }}
      >
        <Story />
      </div>
    ),
  ],
};

/** 未ログイン時にお気に入りを押すと認証案内を表示する。 */
export const LoggedOut: Story = {
  args: { isLoggedIn: false },
  decorators: [
    (Story) => {
      const [request, setRequest] = useState<AuthPromptRequest | null>(null);
      return (
        <AuthPromptContext value={setRequest}>
          <Story />
          <AuthPromptDialog
            open={request !== null}
            request={request}
            onClose={() => setRequest(null)}
            onContinue={() => setRequest(null)}
          />
        </AuthPromptContext>
      );
    },
  ],
};

export const Favorite: Story = {
  args: { isFavorite: true },
};

/** クリック直後の楽観表示と処理中の再操作防止を確認する。 */
export const FavoritePending: Story = {
  args: {
    onToggleFavorite: async () => {
      const responseDelayMs = 3000;
      await new Promise((resolve) => setTimeout(resolve, responseDelayMs));
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'お気に入り' }));
    await expect(
      canvas.getByRole('button', { name: 'お気に入り' }),
    ).toHaveAttribute('aria-disabled', 'true');
  },
};

/** お気に入りを押すと通信失敗を再現し、元の状態への復帰と再試行を確認できる。 */
export const FavoriteFailure: Story = {
  args: {
    onToggleFavorite: async () => {
      const responseDelayMs = 500;
      await new Promise((resolve) => setTimeout(resolve, responseDelayMs));
      throw new Error('Storybook: お気に入り更新の失敗');
    },
  },
};

export const PlayedEmpty: Story = {
  args: {
    isPlayed: true,
    sessions: [],
    nextSession: null,
    videos: [],
    reviews: [],
    reviewTotalCount: 0,
  },
};

export const Minimal: Story = {
  args: {
    scenario: {
      ...scenarioFixture,
      scenarioImageUrl: null,
      description: null,
      author: null,
      avgRating: null,
      reviewCount: 0,
      tags: [],
      distributeUrl: null,
    },
    sessions: [],
    nextSession: null,
    videos: [],
    reviews: [],
    reviewTotalCount: 0,
  },
};

/** 長文タイトル・概要を狭いペインで確認する。 */
export const LongContent: Story = {
  args: {
    scenario: {
      ...scenarioFixture,
      name: '閉ざされた港町に残された約束と失踪事件の真相を探る長い物語',
      description:
        '潮風が運ぶ不穏な噂を頼りに、町の住人たちの記憶をたどります。\n'.repeat(
          20,
        ),
    },
  },
  decorators: NarrowPane.decorators ?? [],
};

/** 改行機会のない英数字・URLを狭い画面で確認する。 */
export const LongUnbrokenContent: Story = {
  ...MobilePage,
  args: {
    variant: 'page',
    scenario: {
      ...scenarioFixture,
      name: 'ScenarioTitleWithoutSpaces'.repeat(6),
      author: 'AuthorNameWithoutSpaces'.repeat(5),
      description: `https://example.com/${'long-path-without-spaces'.repeat(10)}`,
    },
  },
};
