import type { ReactNode } from 'react';

export type WorkspaceLayoutProps = {
  calendarSection: ReactNode;
  selectedTimeBlocksSection: ReactNode;
  sidebarSection: ReactNode;
  mobileSidebarOpen: boolean;
  onMobileSidebarOpenChange: (open: boolean) => void;
  stickyBar: ReactNode;
};
