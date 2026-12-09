import { z } from 'zod';

import { SESSION_CHANNEL_TEMPLATE_IDS } from './templates';

/** ULID（26文字） */
export const appIdSchema = z.string().length(26);
/** Discord の Snowflake */
const snowflakeSchema = z.string().regex(/^\d{17,20}$/);

/**
 * チャンネル作成 RPC の入力。appUserId は操作したアプリのユーザー（アプリ側で認証済み）。
 * RPC はアプリからしか呼べないが、型の保証が無いため形を確かめる
 */
export const createSessionChannelsInputSchema = z.object({
  sessionId: appIdSchema,
  guildId: snowflakeSchema,
  templateId: z.enum(SESSION_CHANNEL_TEMPLATE_IDS),
  appUserId: appIdSchema,
});

export type CreateSessionChannelsInput = z.infer<
  typeof createSessionChannelsInputSchema
>;
