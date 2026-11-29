'use client';

import { useRef } from 'react';
import { Dialog } from '@ark-ui/react/dialog';
import { Portal } from '@ark-ui/react/portal';

import * as styles from './styles';

import { ModalCloseButton } from '@/components/elements/modal';

import type { ReactNode } from 'react';

type WorkspaceLayoutFrameProps = {
  main: ReactNode;
  sidebar: ReactNode;
  sidebarTitle: string;
  hideMobileTitle?: boolean;
  mobileSidebarOpen: boolean;
  onMobileSidebarOpenChange: (open: boolean) => void;
};

export const WorkspaceLayoutFrame = ({
  main,
  sidebar,
  sidebarTitle,
  hideMobileTitle = false,
  mobileSidebarOpen,
  onMobileSidebarOpenChange,
}: WorkspaceLayoutFrameProps) => {
  const mobileDrawerRef = useRef<HTMLDivElement>(null);

  return (
    <>
      <div className={styles.workspace}>
        <div className={styles.workspaceMain}>{main}</div>

        <aside className={styles.desktopSidebar} aria-label={sidebarTitle}>
          {sidebar}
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
                  asChild={hideMobileTitle}
                  className={
                    hideMobileTitle
                      ? styles.mobileDrawerTitleHidden
                      : styles.mobileDrawerTitle
                  }
                >
                  {hideMobileTitle ? <span>{sidebarTitle}</span> : sidebarTitle}
                </Dialog.Title>
                <Dialog.CloseTrigger asChild>
                  <ModalCloseButton />
                </Dialog.CloseTrigger>
              </header>
              <div className={styles.mobileDrawerBody}>{sidebar}</div>
            </Dialog.Content>
          </Dialog.Positioner>
        </Portal>
      </Dialog.Root>
    </>
  );
};
