import { cva } from '@/styled-system/css';

export const feedbackStatusTone = cva({
  variants: {
    status: {
      NEW: { bg: 'bg.muted', color: 'text.body' },
      TRIAGED: { bg: 'warning.subtle', color: 'warning.text' },
      PLANNED: { bg: 'purple.subtle', color: 'text.title' },
      IN_PROGRESS: { bg: 'info.subtle', color: 'info.text' },
      DONE: { bg: 'badge.successBg', color: 'badge.successText' },
      WONT_FIX: { bg: 'badge.errorBg', color: 'badge.errorText' },
      DUPLICATE: { bg: 'bg.muted', color: 'text.secondary' },
    },
  },
});
