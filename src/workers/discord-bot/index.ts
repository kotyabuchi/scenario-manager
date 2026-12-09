import { createClient } from '@supabase/supabase-js';
import { isNil } from 'ramda';

import { createSaveGuildSettings } from './guildRepository';
import { routeInteraction } from './interactions';
import { ephemeral } from './responses';
import { verifyDiscordRequest } from './verify';

import { getAppLogger, setupLogger } from '@/lib/logger';

import type { APIInteraction } from 'discord-api-types/v10';
import type { Database } from '@/db/types';
import type { DiscordBotEnv } from './env';

const INTERACTIONS_PATH = '/interactions';
/** Discord は3秒以内の応答を要求するため、DB 呼び出しはそれより短く打ち切る */
const DB_TIMEOUT_MS = 2000;
/** 署名タイムスタンプの許容ずれ（リプレイ対策） */
const MAX_TIMESTAMP_SKEW_SECONDS = 300;
const logger = getAppLogger(['app', 'discord-bot']);

const createDbClient = (env: DiscordBotEnv) =>
  createClient<Database>(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) =>
        fetch(input, { ...init, signal: AbortSignal.timeout(DB_TIMEOUT_MS) }),
    },
  });

const isFreshTimestamp = (timestamp: string | null): boolean => {
  if (isNil(timestamp)) return false;
  const seconds = Number(timestamp);
  if (!Number.isFinite(seconds)) return false;
  return Math.abs(Date.now() / 1000 - seconds) <= MAX_TIMESTAMP_SKEW_SECONDS;
};

/** 署名検証済みボディを Interaction として最低限の形だけ確認して取り出す */
const parseInteraction = (body: string): APIInteraction | null => {
  try {
    const parsed: unknown = JSON.parse(body);
    if (
      typeof parsed === 'object' &&
      !isNil(parsed) &&
      'type' in parsed &&
      typeof parsed.type === 'number'
    ) {
      // 署名検証で Discord 発であることは保証済み。形の詳細は discord-api-types に委ねる
      return parsed as APIInteraction;
    }
    return null;
  } catch {
    return null;
  }
};

/**
 * Discord からの Interaction（スラッシュコマンド等）を受ける
 */
const handleInteractionRequest = async (
  request: Request,
  env: DiscordBotEnv,
): Promise<Response> => {
  const body = await request.text();
  const timestamp = request.headers.get('X-Signature-Timestamp');
  const isValid =
    isFreshTimestamp(timestamp) &&
    (await verifyDiscordRequest({
      publicKeyHex: env.DISCORD_PUBLIC_KEY,
      signatureHex: request.headers.get('X-Signature-Ed25519'),
      timestamp,
      body,
    }));
  // Discord は署名不正のリクエストに 401 を返すことを要求している
  if (!isValid) {
    return new Response('invalid request signature', { status: 401 });
  }

  const interaction = parseInteraction(body);
  if (isNil(interaction)) return new Response('bad request', { status: 400 });

  try {
    const response = await routeInteraction(interaction, {
      saveGuildSettings: createSaveGuildSettings(createDbClient(env)),
    });
    return Response.json(response);
  } catch (e) {
    logger.error`Interaction の処理で例外: ${e}`;
    return Response.json(
      ephemeral('エラーが発生しました。時間をおいてもう一度お試しください。'),
    );
  }
};

export default {
  async fetch(request, env): Promise<Response> {
    await setupLogger();
    const url = new URL(request.url);
    if (request.method === 'POST' && url.pathname === INTERACTIONS_PATH) {
      return handleInteractionRequest(request, env);
    }
    return new Response('not found', { status: 404 });
  },

  async scheduled(controller): Promise<void> {
    await setupLogger();
    // 通知処理は Batch 2 で実装する
    logger.debug`cron 実行: ${controller.cron}`;
  },
} satisfies ExportedHandler<DiscordBotEnv>;
