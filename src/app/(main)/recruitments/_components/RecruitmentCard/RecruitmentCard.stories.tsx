import { createPublicSession } from '../../../sessions/__mocks__/sessionMocks';
import { RecruitmentCard } from './RecruitmentCard';

import type { Meta, StoryObj } from '@storybook/react';

const session = createPublicSession({
  sessionName: '月蝕の灯台守 新規PL募集',
  sessionDescription:
    '灯台にまつわる失踪事件を調査します。ボイスセッションで、雰囲気重視のゆったり進行です。',
  scheduleDate: '2026-12-13',
  keeperName: 'しおり',
});
const href = `/recruitments/${session.gameSessionId}` as const;
const Card = RecruitmentCard<typeof href>;

const meta = {
  title: 'Pages/Recruitments/一覧/Components/RecruitmentCard',
  component: Card,
  tags: ['autodocs'],
  args: { session, href, isSelected: false },
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: '既定' };

export const Unscheduled: Story = {
  name: '日程未定',
  args: { session: { ...session, scheduleDate: null, keeperName: null } },
};

export const Full: Story = {
  name: '満席',
  args: {
    session: {
      ...session,
      sessionPhase: 'PREPARATION',
      participantCount: 4,
      remainingSeatCount: 0,
    },
  },
};

export const BeginnerFriendly: Story = {
  name: '初心者歓迎',
  args: { session: { ...session, isBeginnerFriendly: true } },
};

export const LongDescription: Story = {
  name: '長い募集文',
  args: {
    session: {
      ...session,
      sessionDescription:
        '舞台は海霧に覆われた港町です。満月の晩に行方をくらました灯台守を探します。海辺の住民から情報を集め、灯台に残された手掛かりをもとに謎を解いてみましょう。探索者の作成は事前に相談できます。初めての方にもルールを説明します。怪異やホラーの描写がありますので、不安な描写があれば参加前にお知らせください。ボイスセッションで、当日は途中で休憩を入れます。',
    },
  },
};

export const Selected: Story = {
  name: '選択中',
  args: { isSelected: true },
};
