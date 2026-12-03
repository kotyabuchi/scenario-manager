import { pageStoryUser } from '../../../../../.storybook/components/PageStoryFrame';
import { SessionBrowseStoryFrame } from '../__mocks__/SessionBrowseStoryFrame';
import { HistoryTab } from '../_components/HistoryTab';
import historyMeta, {
  Empty as EmptyContent,
  Failed as FailedContent,
  Loading as LoadingContent,
} from '../_components/HistoryTab/HistoryTab.stories';
import { LoginPrompt } from '../_components/LoginPrompt';
import { SessionPagePanel } from '../_components/SessionPagePanel';
import { SessionDetailContent } from '../[id]/_components/SessionDetailContent';
import { Completed as DetailContent } from '../[id]/_components/SessionDetailContent.stories';

import { LinkButton } from '@/components/elements/link-button';

import type { Meta, StoryObj } from '@storybook/react';

const selectedId = '01ARZ3NDEKTSV4RRFFQ69G5FAV';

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
      <SessionBrowseStoryFrame
        basePath="/sessions/history"
        user={context.parameters.isGuest === true ? null : pageStoryUser}
        list={
          context.parameters.isGuest === true ? (
            <LoginPrompt message="参加履歴を確認するにはログインが必要です" />
          ) : (
            <SessionPagePanel
              title="セッション履歴"
              headingAction={
                <LinkButton href="/sessions" variant="ghost" size="sm">
                  セッション一覧に戻る
                </LinkButton>
              }
            >
              <Story />
            </SessionPagePanel>
          )
        }
      >
        {context.parameters.showDetail === true ? (
          <SessionDetailContent
            {...DetailContent.args}
            session={{
              ...DetailContent.args.session,
              gameSessionId: selectedId,
            }}
          />
        ) : null}
      </SessionBrowseStoryFrame>
    ),
  ],
  globals: { viewport: { value: 'desktop1920', isRotated: false } },
} satisfies Meta<typeof HistoryTab>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = { name: '既定' };
export const Mobile: Story = {
  name: 'スマホ',
  globals: { viewport: { value: 'smartphone390', isRotated: false } },
};
export const DetailOpen: Story = {
  name: '詳細を開いた状態',
  parameters: {
    showDetail: true,
    nextjs: { navigation: { pathname: `/sessions/history/${selectedId}` } },
  },
};
export const Empty: Story = { ...EmptyContent, name: '空' };
export const Loading: Story = { ...LoadingContent, name: '読み込み中' };
export const Failed: Story = { ...FailedContent, name: '取得失敗' };
export const Guest: Story = {
  name: '未ログイン',
  parameters: { isGuest: true },
};
