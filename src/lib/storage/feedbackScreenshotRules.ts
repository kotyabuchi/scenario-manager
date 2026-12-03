import { FeedbackCategories } from '@/db/enum';

export const FEEDBACK_SCREENSHOT_PREFIX = 'feedback-screenshots/';

export const FEEDBACK_SCREENSHOT_TYPES = [
  'image/png',
  'image/jpeg',
  'image/webp',
] as const;

export const FEEDBACK_SCREENSHOT_EXTENSIONS = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
} as const satisfies Record<(typeof FEEDBACK_SCREENSHOT_TYPES)[number], string>;

export const FEEDBACK_SCREENSHOT_MAX_SIZE = 5 * 1024 * 1024;

export const SCREENSHOT_CATEGORIES = [
  FeedbackCategories.BUG.value,
  FeedbackCategories.UI_UX.value,
] as const;

/** スクリーンショットを添付できる種類か */
export const isScreenshotCategory = (category: string): boolean =>
  SCREENSHOT_CATEGORIES.some((allowed) => allowed === category);
