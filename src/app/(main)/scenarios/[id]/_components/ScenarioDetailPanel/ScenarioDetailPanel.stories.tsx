import { useState } from 'react';
import { expect, userEvent, within } from '@storybook/test';

import { ScenarioDetailPanel } from './ScenarioDetailPanel';
import {
  detailStoryArgs,
  detailStoryVariants,
  ScenarioDetailPanelPreview,
} from './ScenarioDetailPanelPreview';

import { AuthPromptDialog } from '@/components/blocks/AuthPrompt';
import { AuthPromptContext } from '@/components/blocks/AuthPrompt/authPromptContext';
import { TwoPaneStateContext } from '@/components/blocks/TwoPaneLayout';

import type { Meta, StoryObj } from '@storybook/react';
import type { AuthPromptRequest } from '@/components/blocks/AuthPrompt/authPromptContext';

const meta = {
  title: 'Pages/Scenarios/詳細/Components/ScenarioDetailPanel',
  component: ScenarioDetailPanel,
  tags: ['autodocs'],
  render: (args) => <ScenarioDetailPanelPreview {...args} />,
  parameters: {
    layout: 'fullscreen',
    nextjs: { appDirectory: true },
  },
  decorators: [
    (Story, { parameters }) => (
      <TwoPaneStateContext
        value={{
          isDetailOpen: true,
          isListVisible: true,
          openedInApp: parameters.openedInApp === true,
        }}
      >
        <Story />
      </TwoPaneStateContext>
    ),
  ],
  globals: { viewport: { value: 'panelWide', isRotated: false } },
  args: detailStoryArgs,
} satisfies Meta<typeof ScenarioDetailPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const NarrowPane: Story = {
  globals: { viewport: { value: 'panelNarrow', isRotated: false } },
};

export const OpenedInApp: Story = {
  parameters: { openedInApp: true },
};

/** 320px幅で目次と主要アクションを確認する。 */
export const MobilePage: Story = {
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

export const NoImage: Story = { args: detailStoryVariants.noImage };
export const NoReviews: Story = { args: detailStoryVariants.noReviews };
export const NoSessions: Story = { args: detailStoryVariants.noSessions };
export const Played: Story = { args: detailStoryVariants.played };

/** 未ログイン時にお気に入りを押すと認証案内を表示する。 */
export const LoggedOut: Story = {
  args: detailStoryVariants.loggedOut,
  decorators: [
    (Story) => {
      const [request, setRequest] = useState<AuthPromptRequest | null>(null);
      return (
        <AuthPromptContext value={setRequest}>
          <Story />
          <AuthPromptDialog
            open={Boolean(request)}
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
    ...detailStoryVariants.noReviews,
    ...detailStoryVariants.noSessions,
    ...detailStoryVariants.played,
    videos: [],
  },
};

export const Minimal: Story = {
  args: {
    ...detailStoryVariants.noReviews,
    ...detailStoryVariants.noSessions,
    scenario: {
      ...detailStoryVariants.noReviews.scenario,
      scenarioImageUrl: null,
      description: null,
      author: null,
      tags: [],
      distributeUrl: null,
    },
    videos: [],
  },
};

export const LongContent: Story = {
  ...NarrowPane,
  args: detailStoryVariants.longContent,
};

/** 改行機会のない英数字・URLを狭い画面で確認する。 */
export const LongUnbrokenContent: Story = {
  ...MobilePage,
  args: {
    scenario: {
      ...detailStoryArgs.scenario,
      name: 'ScenarioTitleWithoutSpaces'.repeat(6),
      author: 'AuthorNameWithoutSpaces'.repeat(5),
      description: `https://example.com/${'long-path-without-spaces'.repeat(10)}`,
    },
  },
};
