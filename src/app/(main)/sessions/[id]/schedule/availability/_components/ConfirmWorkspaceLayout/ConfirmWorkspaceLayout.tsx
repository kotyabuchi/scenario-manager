import { sectionStack } from '../styles';
import { WorkspaceLayoutFrame } from '../WorkspaceLayoutFrame';

import type { WorkspaceLayoutProps } from '../workspaceLayoutProps';

export const ConfirmWorkspaceLayout = ({
  calendarSection,
  selectedTimeBlocksSection,
  sidebarSection,
  mobileSidebarOpen,
  onMobileSidebarOpenChange,
  stickyBar,
}: WorkspaceLayoutProps) => (
  <WorkspaceLayoutFrame
    sidebarTitle="候補と選択中の日程"
    mobileSidebarOpen={mobileSidebarOpen}
    onMobileSidebarOpenChange={onMobileSidebarOpenChange}
    main={
      <>
        <div className={sectionStack}>
          {calendarSection}
          {selectedTimeBlocksSection}
        </div>
        {stickyBar}
      </>
    }
    sidebar={sidebarSection}
  />
);
