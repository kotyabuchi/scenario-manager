import { fn } from '@storybook/test';
import { useArgs } from 'storybook/preview-api';

import { WorkspaceLayoutFrame } from './WorkspaceLayoutFrame';

import {
  BrowsePanel,
  BrowsePanelHeader,
} from '@/components/blocks/BrowsePanel';
import { Button } from '@/components/elements/button/button';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Components/WorkspaceLayoutFrame',
  component: WorkspaceLayoutFrame,
  args: {
    main: (
      <BrowsePanel>
        <BrowsePanelHeader title="日程確定カレンダー" />
      </BrowsePanel>
    ),
    sidebar: (
      <BrowsePanel>
        <BrowsePanelHeader title="おすすめ候補" />
      </BrowsePanel>
    ),
    sidebarTitle: '候補と選択中の日程',
    mobileSidebarOpen: false,
    onMobileSidebarOpenChange: fn(),
  },
  render: function Render(args) {
    const [, updateArgs] = useArgs();
    const { mobileSidebarOpen } = args;
    const setOpen = (open: boolean) => {
      args.onMobileSidebarOpenChange(open);
      updateArgs({ mobileSidebarOpen: open });
    };

    return (
      <WorkspaceLayoutFrame
        {...args}
        mobileSidebarOpen={mobileSidebarOpen}
        onMobileSidebarOpenChange={setOpen}
        main={
          <>
            {args.main}
            <Button
              onClick={() => setOpen(true)}
              aria-expanded={mobileSidebarOpen}
            >
              候補と選択中の日程
            </Button>
          </>
        }
      />
    );
  },
} satisfies Meta<typeof WorkspaceLayoutFrame>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const MobileDrawer: Story = {
  args: { mobileSidebarOpen: true },
  globals: { viewport: { value: 'smartphone390' } },
};
