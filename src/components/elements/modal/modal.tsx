'use client';

import { useRef } from 'react';
import { Dialog } from '@ark-ui/react/dialog';
import { Portal } from '@ark-ui/react/portal';
import { Warning } from '@phosphor-icons/react/ssr';
import { isNil } from 'ramda';

import { ModalCloseButton } from './ModalCloseButton';
import * as styles from './styles';
import { useVisualViewportBox } from './useVisualViewportBox';

import type { ComponentProps, ReactNode, RefObject } from 'react';

type ModalProps = Pick<
  ComponentProps<typeof Dialog.Root>,
  'role' | 'closeOnInteractOutside' | 'closeOnEscape'
> & {
  open: boolean;
  onOpenChange: (details: { open: boolean }) => void;
  onExitComplete?: () => void;
  title: string;
  children: ReactNode;
  trigger?: ReactNode;
  footer?: ReactNode;
  size?: 'sm' | 'md' | 'lg';
  mobileSheet?: boolean;
  showCloseButton?: boolean;
  initialFocus?: 'field' | 'close' | (() => HTMLElement | null);
  description?: ReactNode;
  alert?: string | null;
  /** 開いたあとに状態が変わり、閉じるボタンへフォーカスを移したいときに使う。 */
  closeButtonRef?: RefObject<HTMLButtonElement | null>;
};

const FIELD_SELECTOR =
  ':is(input:not([type="hidden"], [type="radio"], [type="checkbox"], [type="button"], [type="submit"], [type="reset"]), textarea, select, [role="combobox"]):not(:disabled, [aria-disabled="true"])';

/** 入力・説明・確認に共通するダイアログ。 */
export const Modal = ({
  open,
  onOpenChange,
  onExitComplete,
  title,
  children,
  trigger,
  footer,
  size = 'md',
  mobileSheet = false,
  role = 'dialog',
  showCloseButton = true,
  closeOnInteractOutside = false,
  closeOnEscape = true,
  initialFocus = 'field',
  description,
  alert,
  closeButtonRef,
}: ModalProps) => {
  const contentRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const viewportBox = useVisualViewportBox(open, contentRef);

  const getInitialFocus = () => {
    const fallback = closeRef.current ?? contentRef.current;

    if (typeof initialFocus === 'function') return initialFocus() ?? fallback;
    if (initialFocus === 'close' || isNil(bodyRef.current)) return fallback;

    const fields =
      bodyRef.current.querySelectorAll<HTMLElement>(FIELD_SELECTOR);
    return (
      Array.from(fields).find(
        (field) => !field.closest('[hidden], [inert], [aria-hidden="true"]'),
      ) ?? fallback
    );
  };

  return (
    <Dialog.Root
      open={open}
      onOpenChange={onOpenChange}
      onExitComplete={onExitComplete}
      role={role}
      closeOnInteractOutside={closeOnInteractOutside}
      closeOnEscape={closeOnEscape}
      restoreFocus
      lazyMount
      unmountOnExit
      initialFocusEl={getInitialFocus}
    >
      {trigger ? <Dialog.Trigger asChild>{trigger}</Dialog.Trigger> : null}
      <Portal>
        <Dialog.Backdrop className={styles.backdrop} />
        <Dialog.Positioner
          className={styles.positioner({ mobileSheet })}
          // biome-ignore lint/plugin: 見えている範囲（キーボードを除く）の位置と高さを CSS 変数で渡す
          style={viewportBox}
        >
          <Dialog.Content
            ref={contentRef}
            className={styles.content({ size, mobileSheet })}
          >
            {mobileSheet ? (
              <div className={styles.sheetHandle} aria-hidden />
            ) : null}
            <header className={styles.header}>
              <Dialog.Title className={styles.title}>{title}</Dialog.Title>
              {showCloseButton ? (
                <Dialog.CloseTrigger asChild>
                  <ModalCloseButton
                    ref={(node) => {
                      closeRef.current = node;
                      if (closeButtonRef) closeButtonRef.current = node;
                    }}
                  />
                </Dialog.CloseTrigger>
              ) : null}
            </header>
            <div className={styles.scrollArea({ mobileSheet })}>
              <div ref={bodyRef} className={styles.body({ mobileSheet })}>
                {isNil(description) ? null : (
                  <Dialog.Description asChild>
                    <div className={styles.description}>{description}</div>
                  </Dialog.Description>
                )}
                {children}
              </div>
              {alert ? (
                <div className={styles.alert} role="alert">
                  <Warning size={16} className={styles.alertIcon} aria-hidden />
                  <span>{alert}</span>
                </div>
              ) : null}
              {footer ? (
                <footer className={styles.footer}>{footer}</footer>
              ) : null}
            </div>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
};
