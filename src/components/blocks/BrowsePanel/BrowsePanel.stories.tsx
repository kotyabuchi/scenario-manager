import { fn } from 'storybook/test';

import { BrowseFilterClearButton } from './BrowseFilterClearButton';
import { BrowsePanel } from './BrowsePanel';
import { BrowsePanelHeader } from './BrowsePanelHeader';

import { Button } from '@/components/elements/button/button';
import { css } from '@/styled-system/css';

import type { Meta, StoryObj } from '@storybook/react';

const stack = css({ display: 'grid', gap: '5' });
const panelWidth = css({ maxW: 'sidePanelWidth' });
const listContainer = css({ containerType: 'inline-size' });
const detailHeader = css({
  px: '4',
  py: '3',
  borderBottomWidth: 'hairline',
  borderColor: 'border.subtle',
});
const sessions = Array.from(
  { length: 32 },
  (_, index) => 'セッション募集 ' + (index + 1),
);

const meta = {
  title: 'Components/BrowsePanel',
  component: BrowsePanel,
} satisfies Meta<typeof BrowsePanel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Filters: Story = {
  name: '絞り込みの列',
  decorators: [
    (Story) => (
      <div className={panelWidth}>
        <Story />
      </div>
    ),
  ],
  args: {
    'aria-labelledby': 'browse-panel-filters',
    children: (
      <div className={stack}>
        <BrowsePanelHeader
          id="browse-panel-filters"
          title="絞り込み"
          actions={
            <BrowseFilterClearButton label="条件をクリア" onClick={fn()} />
          }
        />
        <fieldset>
          <legend>状態</legend>
          <label>
            <input type="checkbox" defaultChecked /> 募集中
          </label>
        </fieldset>
      </div>
    ),
  },
};

export const List: Story = {
  name: '一覧の面',
  decorators: [
    (Story) => (
      <div className={listContainer}>
        <Story />
      </div>
    ),
  ],
  args: {
    layout: 'list',
    'aria-labelledby': 'browse-panel-list',
    children: (
      <div className={stack}>
        <BrowsePanelHeader
          id="browse-panel-list"
          level="h1"
          layout="list"
          title="セッション"
          description="参加・主催しているセッション"
          actions={<Button size="sm">セッションを作成</Button>}
        />
        <ul>
          <li>森の古城を探索する</li>
          <li>霧深い港の事件</li>
        </ul>
      </div>
    ),
  },
};

export const CompactList: Story = {
  name: '縮めた一覧',
  decorators: [
    (Story) => (
      <div className={panelWidth}>
        <Story />
      </div>
    ),
  ],
  args: {
    as: 'nav',
    layout: 'compact',
    'aria-labelledby': 'browse-panel-compact',
    fixedHeader: (
      <BrowsePanelHeader
        id="browse-panel-compact"
        title="募集"
        layout="compact"
        titleAddon={<span>{sessions.length}件</span>}
      />
    ),
    children: (
      <ul className={stack}>
        {sessions.map((title) => (
          <li key={title}>{title}</li>
        ))}
      </ul>
    ),
  },
};

export const Detail: Story = {
  name: '詳細の面',
  args: {
    layout: 'detail',
    'aria-labelledby': 'browse-panel-detail',
    fixedHeader: <div className={detailHeader}>募集詳細</div>,
    children: (
      <div className={stack}>
        <BrowsePanelHeader
          id="browse-panel-detail"
          layout="detail"
          title="募集文"
        />
        <p>土曜日の夜に「森の古城を探索する」を遊びます。</p>
      </div>
    ),
  },
};
