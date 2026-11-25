import {
  PageStoryFrame,
  pageStoryUser,
} from '../../../../../.storybook/components/PageStoryFrame';
import { HistoryTab } from '../_components/HistoryTab';
import historyMeta, {
  Empty as EmptyContent,
  Failed as FailedContent,
  Loading as LoadingContent,
} from '../_components/HistoryTab/HistoryTab.stories';
import { LoginPrompt } from '../_components/LoginPrompt';
import { SessionPagePanel } from '../_components/SessionPagePanel';
import { SessionWorkspace } from '../_components/SessionWorkspace/SessionWorkspace';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Pages/Sessions/履歴',
  component: HistoryTab,
  parameters: {
    layout: 'fullscreen',
    nextjs: {
      appDirectory: true,
      navigation: { pathname: '/sessions/history' },
    },
  },
  args: { ...historyMeta.args, viewerId: pageStoryUser.userId },
  decorators: [
    (Story, context) => (
      <PageStoryFrame
        user={context.parameters.isGuest === true ? null : pageStoryUser}
      >
        <SessionWorkspace basePath="/sessions" detail={null}>
          {context.parameters.isGuest === true ? (
            <LoginPrompt
              message="参加履歴を確認するにはログインが必要です"
              returnTo="/sessions/history"
            />
          ) : (
            <SessionPagePanel
              title="セッション履歴"
              link={{ href: '/sessions', label: 'セッション一覧に戻る' }}
            >
              <Story />
            </SessionPagePanel>
          )}
        </SessionWorkspace>
      </PageStoryFrame>
    ),
  ],
} satisfies Meta<typeof HistoryTab>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Empty: Story = EmptyContent;
export const Loading: Story = LoadingContent;
export const Failed: Story = FailedContent;
export const Guest: Story = { parameters: { isGuest: true } };
