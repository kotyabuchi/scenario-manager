'use client';

import { useRef } from 'react';
import { Dialog } from '@ark-ui/react/dialog';
import { Portal } from '@ark-ui/react/portal';

import * as styles from './styles';

import { ModalCloseButton } from '@/components/elements/modal';

import type { ReactNode } from 'react';

type AvailabilityWorkspaceLayoutProps = {
  variant?: 'submit' | 'confirm';
  calendarSection: ReactNode;
  selectedTimeBlocksSection: ReactNode;
  sidebarSection: ReactNode;
  mobileSidebarTitle: string;
  mobileSidebarOpen: boolean;
  onMobileSidebarOpenChange: (open: boolean) => void;
  stickyBar?: ReactNode;
};

export const AvailabilityWorkspaceLayout = ({
  variant = 'submit',
  calendarSection,
  selectedTimeBlocksSection,
  sidebarSection,
  mobileSidebarTitle,
  mobileSidebarOpen,
  onMobileSidebarOpenChange,
  stickyBar,
}: AvailabilityWorkspaceLayoutProps) => {
  const mobileDrawerRef = useRef<HTMLDivElement>(null);

  return (
    <>
      <div className={styles.workspace}>
        <div className={styles.workspaceMain}>
          {variant === 'confirm' ? (
            <div className={styles.sectionStack}>
              {calendarSection}
              {selectedTimeBlocksSection}
            </div>
          ) : (
            <div className={styles.workspacePanels}>
              <div className={styles.workspacePanel}>{calendarSection}</div>
              <div className={styles.workspacePanel}>
                {selectedTimeBlocksSection}
              </div>
            </div>
          )}

          {stickyBar}
        </div>

        <aside
          className={styles.desktopSidebar}
          aria-label={mobileSidebarTitle}
        >
          {variant === 'confirm' ? (
            sidebarSection
          ) : (
            <div className={styles.card}>
              <div className={styles.cardBody}>{sidebarSection}</div>
            </div>
          )}
        </aside>
      </div>

      <Dialog.Root
        open={mobileSidebarOpen}
        onOpenChange={(details) => onMobileSidebarOpenChange(details.open)}
        closeOnInteractOutside
        unmountOnExit
        initialFocusEl={() => mobileDrawerRef.current}
      >
        <Portal>
          <Dialog.Backdrop className={styles.mobileDrawerBackdrop} />
          <Dialog.Positioner className={styles.mobileDrawerPositioner}>
            <Dialog.Content
              ref={mobileDrawerRef}
              className={styles.mobileDrawerContent}
            >
              <div className={styles.mobileDrawerHandle} aria-hidden="true">
                <div className={styles.mobileDrawerHandleBar} />
              </div>
              <header className={styles.mobileDrawerHeader}>
                <Dialog.Title className={styles.mobileDrawerTitle}>
                  {mobileSidebarTitle}
                </Dialog.Title>
                <Dialog.CloseTrigger asChild>
                  <ModalCloseButton />
                </Dialog.CloseTrigger>
              </header>
              <div className={styles.mobileDrawerBody}>{sidebarSection}</div>
            </Dialog.Content>
          </Dialog.Positioner>
        </Portal>
      </Dialog.Root>
    </>
  );
};
