import { isNil } from 'ramda';

import { err, ok, type Result } from '@/types/result';

import type {
  RESTPostAPIChannelMessageJSONBody,
  RESTPostAPIGuildChannelJSONBody,
} from 'discord-api-types/v10';
import type { DiscordBotEnv } from './env';

const DISCORD_API_BASE = 'https://discord.com/api/v10';
/** Cron の実行時間を食い潰さないよう Discord API 呼び出しも打ち切る */
const DISCORD_TIMEOUT_MS = 5000;
const RATE_LIMITED_STATUS = 429;
const NOT_FOUND_STATUS = 404;
const FORBIDDEN_STATUS = 403;

/** Discord API のエラー（HTTP ステータスを保持） */
export class DiscordApiError extends Error {
  readonly status: number;

  constructor(status: number, body: string) {
    super(`Discord API ${status}: ${body}`);
    this.name = 'DiscordApiError';
    this.status = status;
  }
}

type HttpMethod = 'GET' | 'POST' | 'DELETE';

const requestJson = async (
  env: DiscordBotEnv,
  method: HttpMethod,
  path: string,
  body?: unknown,
): Promise<Result<unknown>> => {
  try {
    const response = await fetch(`${DISCORD_API_BASE}${path}`, {
      method,
      headers: {
        Authorization: `Bot ${env.DISCORD_BOT_TOKEN}`,
        'Content-Type': 'application/json',
      },
      ...(isNil(body) ? {} : { body: JSON.stringify(body) }),
      signal: AbortSignal.timeout(DISCORD_TIMEOUT_MS),
    });
    const text = await response.text();
    if (!response.ok) return err(new DiscordApiError(response.status, text));
    // 204 No Content（削除など）は本文が空
    const parsed: unknown = text === '' ? null : JSON.parse(text);
    return ok(parsed);
  } catch (e) {
    return err(
      e instanceof Error ? e : new Error('Discord API 呼び出しで例外'),
    );
  }
};

const postJson = (env: DiscordBotEnv, path: string, body: unknown) =>
  requestJson(env, 'POST', path, body);

/** GET で取得する（形の検証は呼び出し側で行う） */
export const getJson = (env: DiscordBotEnv, path: string) =>
  requestJson(env, 'GET', path);

/** API 応答からチャンネル ID を取り出す（形が想定外なら null） */
const channelIdOf = (data: unknown): string | null =>
  typeof data === 'object' &&
  !isNil(data) &&
  'id' in data &&
  typeof data.id === 'string'
    ? data.id
    : null;

/**
 * 一時的な失敗（レート制限・Discord 側の障害・タイムアウト・通信断）か。
 * 一時的な失敗は記録せず次回の Cron で再送する。DM 拒否などは再送しない。
 */
export const isRetryableError = (error: Error): boolean =>
  error instanceof DiscordApiError
    ? error.status === RATE_LIMITED_STATUS || error.status >= 500
    : true;

/** レート制限に当たったか（残りの送信を打ち切る判断に使う） */
export const isRateLimited = (error: Error): boolean =>
  error instanceof DiscordApiError && error.status === RATE_LIMITED_STATUS;

/**
 * チャンネルにメッセージを投稿する
 */
export const sendChannelMessage = async (
  env: DiscordBotEnv,
  channelId: string,
  message: RESTPostAPIChannelMessageJSONBody,
): Promise<Result<void>> => {
  const result = await postJson(
    env,
    `/channels/${channelId}/messages`,
    message,
  );
  return result.success ? ok(undefined) : result;
};

/**
 * ユーザーに DM を送る（DM チャンネルを開いてから投稿する）。
 * Bot と共通のサーバーが無い・DM を拒否している場合は失敗する。
 */
export const sendDirectMessage = async (
  env: DiscordBotEnv,
  discordUserId: string,
  message: RESTPostAPIChannelMessageJSONBody,
): Promise<Result<void>> => {
  const channel = await postJson(env, '/users/@me/channels', {
    recipient_id: discordUserId,
  });
  if (!channel.success) return channel;
  const id = channelIdOf(channel.data);
  if (isNil(id)) return err(new Error('DM チャンネルの ID を取得できません'));
  return sendChannelMessage(env, id, message);
};

/** 1通の DM に必要な Discord API 呼び出し回数（DM チャンネル作成 + 投稿） */
export const DM_REQUEST_COST = 2;
/** 1件のチャンネル投稿に必要な Discord API 呼び出し回数 */
export const CHANNEL_MESSAGE_REQUEST_COST = 1;

/** 権限不足か */
export const isForbidden = (error: Error): boolean =>
  error instanceof DiscordApiError && error.status === FORBIDDEN_STATUS;

/** 見つからない（削除済み・未参加）か */
export const isNotFound = (error: Error): boolean =>
  error instanceof DiscordApiError && error.status === NOT_FOUND_STATUS;

/**
 * サーバーにチャンネル（カテゴリを含む）を作成し、作成したチャンネルの ID を返す
 */
export const createGuildChannel = async (
  env: DiscordBotEnv,
  guildId: string,
  body: RESTPostAPIGuildChannelJSONBody,
): Promise<Result<string>> => {
  const result = await postJson(env, `/guilds/${guildId}/channels`, body);
  if (!result.success) return result;
  const id = channelIdOf(result.data);
  return isNil(id)
    ? err(new Error('作成したチャンネルの ID を取得できません'))
    : ok(id);
};

/** チャンネルを削除する。既に無ければ成功扱い */
export const deleteChannel = async (
  env: DiscordBotEnv,
  channelId: string,
): Promise<Result<void>> => {
  const result = await requestJson(env, 'DELETE', `/channels/${channelId}`);
  if (result.success || isNotFound(result.error)) return ok(undefined);
  return result;
};
