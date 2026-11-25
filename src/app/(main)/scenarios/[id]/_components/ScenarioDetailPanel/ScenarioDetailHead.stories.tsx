import { scenarioFixture } from './fixtures';
import { ScenarioDetailHead } from './ScenarioDetailHead';

import type { Meta, StoryObj } from '@storybook/react';
import type { ScenarioDetail } from '../../interface';

const base = {
  scenarioId: 'scn_01',
  name: '海辺のあいまいな約束',
  author: '名無しのGM',
  description:
    '海辺の街の不思議な噂を追う、探索とRPを中心とした現代日本クローズドシナリオです。',
  scenarioImageUrl: '/storybook/scenario-umibe.jpg',
  distributeUrl: 'https://example.com',
  sourceType: 'manual',
  minPlayer: 3,
  maxPlayer: 4,
  minPlaytime: 180,
  maxPlaytime: 300,
  handoutType: 'SECRET',
  system: { name: 'CoC 6版' },
  tags: [
    { tagId: 't1', name: 'クローズド', color: 'oklch(0.65 0.15 25)' },
    { tagId: 't2', name: '現代日本', color: 'oklch(0.65 0.13 250)' },
    { tagId: 't3', name: '青春', color: 'oklch(0.70 0.12 150)' },
    { tagId: 't4', name: 'RP重視', color: 'oklch(0.62 0.14 310)' },
  ],
  avgRating: 4.2,
  reviewCount: 12,
} as unknown as ScenarioDetail;

const meta = {
  title: 'Pages/Scenarios/詳細/Components/ScenarioDetailHead',
  component: ScenarioDetailHead,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  decorators: [
    (Story) => (
      <div
        style={{
          background: 'var(--colors-white)',
          padding: 24,
          maxWidth: 760,
        }}
      >
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ScenarioDetailHead>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 画像あり（通常）。新着バッジ＋評価 */
export const Default: Story = {
  args: { scenario: base, badges: [{ label: '新着', variant: 'success' }] },
};

/** 画像なし（プレースホルダー） */
export const NoImage: Story = {
  args: {
    scenario: { ...base, scenarioImageUrl: null } as unknown as ScenarioDetail,
  },
};

/** 複数バッジ（左寄せ）＋評価（右寄せ・縮小なし） */
export const WithBadges: Story = {
  args: {
    scenario: base,
    badges: [
      { label: '新着', variant: 'success' },
      { label: '募集中', variant: 'recruiting' },
    ],
  },
};

/** 評価・概要なし（最小） */
export const Minimal: Story = {
  args: {
    scenario: {
      ...base,
      description: null,
      avgRating: null,
      author: null,
      tags: [],
    } as unknown as ScenarioDetail,
  },
};

/** 長いタイトル・作者名を狭い画面でも保持する。 */
export const LongContent: Story = {
  args: {
    scenario: {
      ...scenarioFixture,
      name: '閉ざされた港町に残された約束と失踪事件の真相を探る長い物語',
      author: 'シナリオ制作サークル・海辺のアトリエ共同制作チーム',
    },
  },
  globals: { viewport: { value: 'mobile1', isRotated: false } },
};
