import type { Database } from '@/db/types';
import type { ChannelAudience } from './templates';

type Tables = Database['public']['Tables'];

type ChannelSessionRow = Pick<
  Tables['game_sessions']['Row'],
  | 'game_session_id'
  | 'session_name'
  | 'session_phase'
  | 'schedule_phase'
  | 'keeper_id'
  | 'created_by_id'
  | 'recruited_player_count'
  | 'max_participant_count'
>;
type ChannelParticipantRow = Pick<
  Tables['session_participants']['Row'],
  'user_id' | 'participant_type' | 'approved_at' | 'created_at'
>;
type ChannelUserRow = Pick<
  Tables['users']['Row'],
  'user_id' | 'discord_account_id'
>;
type SessionChannelsRow = Pick<
  Tables['session_discord_channels']['Row'],
  'session_id' | 'is_ready' | 'created_at'
>;

/** session_discord_channels.channels に保存する1件 */
type StoredChannel = {
  channel_id: string;
  name: string;
  audience: ChannelAudience;
  slot: number | null;
  assigned_discord_user_id: string | null;
};

/** アプリへ返す失敗の種類。message はそのまま画面に出せる文言にする */
type ChannelErrorCode =
  | 'INVALID_INPUT'
  | 'RATE_LIMITED'
  | 'NOT_FOUND'
  | 'FORBIDDEN'
  | 'DISCORD_NOT_LINKED'
  | 'GUILD_NOT_SETUP'
  | 'ALREADY_EXISTS'
  | 'IN_PROGRESS'
  | 'BOT_MISSING_PERMISSIONS'
  | 'UNAVAILABLE';

/**
 * RPC で返す失敗。Error は RPC 越しに型情報が落ちるため、プレーンな値にする
 */
type ChannelError = { code: ChannelErrorCode; message: string };

/** 作成先候補のサーバー */
type ManageableGuild = { guildId: string; guildName: string };

/** チャンネル作成の結果 */
type CreatedSessionChannels = {
  guildId: string;
  categoryId: string;
  /** 最初のテキストチャンネルへのリンク（カテゴリ自体はリンクできない） */
  channelUrl: string;
  /** 作成した PC 別チャンネルの数（上限で切り詰めた場合は募集人数より少ない） */
  playerChannelCount: number;
  /** Discord 未連携・サーバー未参加などで権限を付けられなかった参加者の数 */
  skippedMemberCount: number;
};

export type { CreateSessionChannelsInput } from './schema';
export type {
  ChannelError,
  ChannelErrorCode,
  CreatedSessionChannels,
  ManageableGuild,
  ChannelParticipantRow,
  ChannelSessionRow,
  ChannelUserRow,
  SessionChannelsRow,
  StoredChannel,
};
