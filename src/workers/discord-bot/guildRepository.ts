import { err, ok, type Result } from '@/types/result';

import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/db/types';

type DiscordGuildInsert =
  Database['public']['Tables']['discord_guilds']['Insert'];

/** is_reminder_enabled を省略すると既存値を維持する（新規時は DB 既定値） */
type GuildSettings = Pick<
  DiscordGuildInsert,
  | 'guild_id'
  | 'notify_channel_id'
  | 'is_reminder_enabled'
  | 'configured_by_discord_id'
>;

/** サーバー設定の保存関数（テストで差し替えられるよう関数型で受け渡す） */
type SaveGuildSettings = (settings: GuildSettings) => Promise<Result<void>>;

/**
 * discord_guilds に設定を upsert する関数を作る
 */
export const createSaveGuildSettings =
  (client: SupabaseClient<Database>): SaveGuildSettings =>
  async (settings) => {
    try {
      const { error } = await client
        .from('discord_guilds')
        .upsert(
          { ...settings, updated_at: new Date().toISOString() },
          { onConflict: 'guild_id' },
        );
      if (error) return err(new Error(error.message));
      return ok(undefined);
    } catch (e) {
      return err(
        e instanceof Error ? e : new Error('サーバー設定の保存で例外'),
      );
    }
  };

export type { GuildSettings, SaveGuildSettings };
