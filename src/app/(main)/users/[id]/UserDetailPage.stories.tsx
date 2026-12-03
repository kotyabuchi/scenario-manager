import { fn } from 'storybook/test';

import {
  PageStoryFrame,
  pageStoryUser,
} from '../../../../../.storybook/components/PageStoryFrame';
import {
  emptyUserViewModel,
  otherUserViewModel,
  ownUserViewModel,
} from './__mocks__/userDetail';
import { UserDetailContent } from './_components/UserDetailContent';
import UserDetailError from './error';
import UserProfileLoading from './loading';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Pages/Users/詳細',
  component: UserDetailContent,
  args: { viewModel: ownUserViewModel },
  parameters: {
    layout: 'fullscreen',
    nextjs: {
      appDirectory: true,
      navigation: { pathname: `/users/${ownUserViewModel.user.userId}` },
    },
  },
  globals: { viewport: { value: 'desktop1920', isRotated: false } },
  decorators: [
    (Story, { args }) => (
      <PageStoryFrame
        user={
          args.viewModel.isOwnProfile
            ? {
                ...pageStoryUser,
                userId: args.viewModel.user.userId,
                nickname: args.viewModel.user.nickname,
                avatar: args.viewModel.user.image,
              }
            : { ...pageStoryUser, userId: 'story-viewer', nickname: 'あかね' }
        }
      >
        <Story />
      </PageStoryFrame>
    ),
  ],
} satisfies Meta<typeof UserDetailContent>;

export default meta;
type Story = StoryObj<typeof meta>;

const mobile = { viewport: { value: 'smartphone390', isRotated: false } };

export const OwnProfile: Story = { name: '本人・PC' };
export const OwnProfileMobile: Story = {
  name: '本人・スマホ',
  globals: mobile,
};

export const OtherProfile: Story = {
  name: '他人・PC',
  args: { viewModel: otherUserViewModel },
};
export const OtherProfileMobile: Story = {
  ...OtherProfile,
  name: '他人・スマホ',
  globals: mobile,
};

export const Empty: Story = {
  name: '空・PC',
  args: { viewModel: emptyUserViewModel },
  parameters: {
    nextjs: {
      navigation: { pathname: `/users/${emptyUserViewModel.user.userId}` },
    },
  },
};
export const EmptyMobile: Story = {
  ...Empty,
  name: '空・スマホ',
  globals: mobile,
};

export const Loading: Story = {
  name: '読み込み中・PC',
  render: () => <UserProfileLoading />,
};
export const LoadingMobile: Story = {
  ...Loading,
  name: '読み込み中・スマホ',
  globals: mobile,
};

const loadError = new Error('公開プロフィールの取得に失敗しました');
const reset = fn();
export const LoadError: Story = {
  name: 'エラー・PC',
  render: () => <UserDetailError error={loadError} reset={reset} />,
};
export const LoadErrorMobile: Story = {
  ...LoadError,
  name: 'エラー・スマホ',
  globals: mobile,
};
