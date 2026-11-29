'use client';

import { useRef } from 'react';
import { Dialog } from '@ark-ui/react/dialog';
import { Portal } from '@ark-ui/react/portal';

import * as styles from './styles';

import { BrowsePanel } from '@/components/blocks/BrowsePanel';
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
  variant = 'confirm',
  calendarSection,
  selectedTimeBlocksSection,
  sidebarSection,
  mobileSidebarTitle,
  mobileSidebarOpen,
  onMobileSidebarOpenChange,
  stickyBar,
}: AvailabilityWorkspaceLayoutProps) => {
  const isSubmit = variant === 'submit';
  const mobileDrawerRef = useRef<HTMLDivElement>(null);

  return (
    <>
      <div className={styles.workspace}>
        <div className={styles.workspaceMain}>
          <div className={styles.workspacePanels}>
            {isSubmit ? (
              <>
                <BrowsePanel>{calendarSection}</BrowsePanel>
                <BrowsePanel>{selectedTimeBlocksSection}</BrowsePanel>
              </>
            ) : (
              <>
                <div className={styles.workspacePanel}>{calendarSection}</div>
                <div className={styles.workspacePanel}>
                  {selectedTimeBlocksSection}
                </div>
              </>
            )}
          </div>

          {stickyBar}
        </div>

        <aside
          className={styles.desktopSidebar}
          aria-label={mobileSidebarTitle}
        >
          {isSubmit ? (
            <BrowsePanel>{sidebarSection}</BrowsePanel>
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
                <Dialog.Title
                  asChild={isSubmit}
                  className={
                    isSubmit
                      ? styles.mobileDrawerTitleHidden
                      : styles.mobileDrawerTitle
                  }
                >
                  {isSubmit ? (
                    <span>{mobileSidebarTitle}</span>
                  ) : (
                    mobileSidebarTitle
                  )}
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
