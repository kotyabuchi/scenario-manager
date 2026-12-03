import { isNil } from 'ramda';
import { z } from 'zod';

import { FeedbackCategories } from '@/db/enum';
import {
  FEEDBACK_SCREENSHOT_MAX_SIZE,
  FEEDBACK_SCREENSHOT_TYPES,
  isScreenshotCategory,
} from '@/lib/storage/feedbackScreenshotRules';

export const feedbackTextSchema = z.object({
  category: z.enum(
    [
      FeedbackCategories.BUG.value,
      FeedbackCategories.FEATURE.value,
      FeedbackCategories.UI_UX.value,
      FeedbackCategories.OTHER.value,
    ],
    {
      message: 'カテゴリを選択してください',
    },
  ),
  title: z
    .string()
    .min(1, 'タイトルを入力してください')
    .max(100, 'タイトルは100文字以内で入力してください'),
  description: z
    .string()
    .min(1, '詳細を入力してください')
    .max(2000, '詳細は2000文字以内で入力してください'),
});

export const feedbackFormSchema = feedbackTextSchema
  .extend({
    screenshot: z
      .instanceof(File, {
        error: 'スクリーンショットには画像ファイルを指定してください',
      })
      .nullable()
      .optional(),
  })
  .superRefine(({ category, screenshot }, context) => {
    if (isNil(screenshot)) return;

    if (!isScreenshotCategory(category)) {
      context.addIssue({
        code: 'custom',
        path: ['screenshot'],
        message:
          'この種類のフィードバックにはスクリーンショットを添付できません',
      });
    }
    if (!FEEDBACK_SCREENSHOT_TYPES.some((type) => type === screenshot.type)) {
      context.addIssue({
        code: 'custom',
        path: ['screenshot'],
        message: 'スクリーンショットはPNG、JPEG、WebP形式にしてください',
      });
    }
    if (screenshot.size > FEEDBACK_SCREENSHOT_MAX_SIZE) {
      context.addIssue({
        code: 'custom',
        path: ['screenshot'],
        message: 'スクリーンショットは5MB以下にしてください',
      });
    }
  });

export type FeedbackFormValues = z.infer<typeof feedbackFormSchema>;
