import { recruitmentCardFixture, recruitmentSessionId } from './fixtures';
import { RecruitmentSessionCard } from './RecruitmentSessionCard';

import type { Meta, StoryObj } from '@storybook/react';
import type { Route } from 'next';

const session = {
  ...recruitmentCardFixture,
  sessionDescription:
    '灯台にまつわる失踪事件を調査します。雰囲気重視のゆったり進行です。',
};

const meta = {
  title: 'Components/RecruitmentSessionCard',
  component: RecruitmentSessionCard,
  args: {
    session,
    href: `/recruitments/${recruitmentSessionId}` as Route,
    heading: 'h2',
  },
} satisfies Meta<typeof RecruitmentSessionCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Full: Story = {
  args: { session: { ...session, remainingSeatCount: 0 } },
};

export const Unscheduled: Story = {
  args: { session: { ...session, scheduleDate: null } },
};

export const KeeperUndecided: Story = {
  name: 'GM未定',
  args: { session: { ...session, isKeeperUndecided: true } },
};

export const WithoutScenario: Story = {
  name: 'シナリオ無し',
  args: {
    session: {
      ...session,
      sessionName: '週末のセッション',
      scenarioName: '',
      systemName: '',
      systemColor: null,
      minPlaytime: null,
      maxPlaytime: null,
    },
  },
};
