import { type ButtonHTMLAttributes, forwardRef } from 'react';
import { X } from '@phosphor-icons/react/ssr';

import { IconButton } from '@/components/elements/icon-button/icon-button';

type ModalCloseButtonProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'children' | 'className' | 'style' | 'type'
>;

export const ModalCloseButton = forwardRef<
  HTMLButtonElement,
  ModalCloseButtonProps
>((props, ref) => (
  <IconButton asChild ref={ref} variant="subtle" status="secondary" size="sm">
    <button
      {...props}
      type="button"
      aria-label={props['aria-label'] ?? '閉じる'}
    >
      <X aria-hidden />
    </button>
  </IconButton>
));

ModalCloseButton.displayName = 'ModalCloseButton';
