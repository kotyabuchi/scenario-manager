import { useState } from 'react';
import { userEvent, within } from '@storybook/test';

import { ScenarioKeywordSearch } from '../ScenarioListPanel/ScenarioKeywordSearch';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Pages/Scenarios/一覧/Components/SearchQueryInput',
  component: ScenarioKeywordSearch,
  args: {
    value: '',
    onChange: () => {},
    onSubmit: () => {},
    systems: [{ systemId: 'coc', name: 'クトゥルフ神話TRPG' }],
    tags: [
      { tagId: 'exploration', name: '探索' },
      { tagId: 'horror', name: 'ホラー' },
      { tagId: 'gore', name: 'グロ' },
      { tagId: 'light-horror', name: 'ホラー（軽め）' },
      { tagId: 'psycho-horror', name: 'サイコホラー' },
      { tagId: 'japanese-horror', name: '和風ホラー' },
    ],
  },
  render: function Render({ value: initialValue, ...args }) {
    const [value, setValue] = useState(initialValue);
    return (
      <ScenarioKeywordSearch {...args} value={value} onChange={setValue} />
    );
  },
} satisfies Meta<typeof ScenarioKeywordSearch>;

export default meta;
type Story = StoryObj<typeof meta>;

const openCompletions: NonNullable<Story['play']> = async ({
  canvasElement,
}) => {
  await userEvent.click(
    within(canvasElement).getByRole('combobox', { name: 'フリーワード検索' }),
  );
  await userEvent.keyboard('{End}');
};

export const Default: Story = {};

export const FilterKeys: Story = {
  args: { value: 'ta' },
  play: openCompletions,
};

export const TagNames: Story = {
  args: { value: '深海 tags:探索,ホ' },
  play: openCompletions,
};

export const Categories: Story = {
  args: { value: 'author:山田 is:' },
  play: openCompletions,
};

export const Highlighted: Story = {
  args: { value: '深海 tags:ホラー,探索 players:2-4' },
};

export const HighlightedExclusions: Story = {
  args: { value: '深海 -霧 tags:ホラー -tags:グロ -is:fav -author:山田' },
};

export const ExclusionKeys: Story = {
  args: { value: 'tags:ホラー -ta' },
  play: openCompletions,
};

export const UnknownName: Story = {
  args: {
    value: '深海 tags:ホラー,探索 players:2-4 tags:深淵系',
    unmatched: ['tags:深淵系'],
  },
};
