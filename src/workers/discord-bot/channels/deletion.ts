import { isEmpty, isNil } from 'ramda';

import {
  deleteChannel,
  isNotFound,
  listGuildChannels,
  sendChannelMessage,
} from '../discordApi';
import { DAY_MS } from '../notifications/constants';
import { toJstDisplay } from '../notifications/format';
import { noteFailure, spend } from './budget';
import {
  deleteReadyRecord,
  deleteStaleCreation,
  updateRecord,
} from './maintenanceRepository';

import { getAppLogger } from '@/lib/logger';

import type { DiscordBotEnv } from '../env';
import type { Budget, RecordOutcome } from './budget';
import type {
  ChannelRecordRow,
  ChannelSessionRow,
  StoredChannel,
} from './types';

const logger = getAppLogger(['app', 'discord-bot']);

/** 終了・中止からチャンネル削除までの猶予 */
export const DELETE_GRACE_MS = 7 * DAY_MS;

/** 終了・中止したセッションに、削除予定を知らせて削除日時を記録する */
export const scheduleDeletion = async (
  env: DiscordBotEnv,
  record: ChannelRecordRow,
  session: ChannelSessionRow,
  channels: StoredChannel[],
  budget: Budget,
  now: Date,
): Promise<RecordOutcome> => {
  const firstText = channels.find((c) => c.kind === 'text');
  if (!spend(budget, (isNil(firstText) ? 0 : 1) + 1)) return 'deferred';
  const deleteAfter = new Date(now.getTime() + DELETE_GRACE_MS);
  if (!isNil(firstText)) {
    const ended = session.session_phase === 'CANCELLED' ? '中止' : '終了';
    const sent = await sendChannelMessage(env, firstText.channel_id, {
      content: `このセッションは${ended}しました。このカテゴリのチャンネルは ${toJstDisplay(deleteAfter)} 以降に自動で削除されます。残したいログや画像は早めに保存してください。`,
    });
    // 告知できなくても削除予定は記録する（チャンネルが既に消されている場合など）
    if (!sent.success) {
      noteFailure(budget, sent.error);
      logger.warn`削除予定の告知に失敗: ${record.session_id} ${sent.error}`;
    }
  }
  const saved = await updateRecord(
    env,
    record.session_id,
    { deleteAfter },
    now,
  );
  if (!saved.success) {
    logger.error`削除予定の記録に失敗: ${record.session_id} ${saved.error}`;
    return 'failed';
  }
  return 'deletionScheduled';
};

/** 子チャンネル → カテゴリの順に削除し、すべて消えたら記録も消す */
export const deleteSessionChannels = async (
  env: DiscordBotEnv,
  record: ChannelRecordRow,
  channels: StoredChannel[],
  budget: Budget,
  now: Date,
): Promise<RecordOutcome> => {
  const categoryCost = isNil(record.category_id) ? 0 : 1;
  if (!spend(budget, channels.length + categoryCost + 1)) return 'deferred';

  const remaining: StoredChannel[] = [];
  for (const channel of channels) {
    if (budget.isRateLimited) {
      remaining.push(channel);
      continue;
    }
    const deleted = await deleteChannel(env, channel.channel_id);
    if (!deleted.success) {
      noteFailure(budget, deleted.error);
      remaining.push(channel);
    }
  }

  // 子チャンネルが残っているうちにカテゴリを消すと、残りがカテゴリ外に散らばるため後回しにする
  let isCategoryDeleted = isNil(record.category_id);
  if (
    isEmpty(remaining) &&
    !isNil(record.category_id) &&
    !budget.isRateLimited
  ) {
    const deleted = await deleteChannel(env, record.category_id);
    if (deleted.success) {
      isCategoryDeleted = true;
    } else {
      noteFailure(budget, deleted.error);
      logger.warn`カテゴリを削除できません: ${record.session_id} ${deleted.error}`;
    }
  }

  if (isEmpty(remaining) && isCategoryDeleted) {
    const removed = await deleteReadyRecord(env, record.session_id);
    if (!removed.success) {
      logger.error`削除済み記録の消去に失敗: ${record.session_id} ${removed.error}`;
      return 'failed';
    }
    return 'deleted';
  }
  logger.warn`チャンネルの一部を削除できません: ${record.session_id} 残り${remaining.length}件`;
  // 消せたチャンネルは記録から外し、次回は残りだけをやり直す
  const saved = await updateRecord(
    env,
    record.session_id,
    { channels: remaining },
    now,
  );
  if (!saved.success) {
    logger.error`削除の途中経過の記録に失敗: ${record.session_id} ${saved.error}`;
  }
  return 'failed';
};

/**
 * 作成処理が途中で打ち切られて残ったカテゴリと子チャンネルを片付け、記録を消す。
 * 片付けられたら true
 */
export const cleanStaleCreation = async (
  env: DiscordBotEnv,
  record: ChannelRecordRow,
  staleBefore: Date,
  budget: Budget,
): Promise<boolean> => {
  if (isNil(record.category_id)) {
    if (!spend(budget, 1)) return false;
  } else {
    const categoryId = record.category_id;
    if (!spend(budget, 1)) return false;
    const listed = await listGuildChannels(env, record.guild_id);
    if (!listed.success) {
      noteFailure(budget, listed.error);
      // Bot がサーバーから外されている場合は片付けようがないので記録だけ消す
      if (!isNotFound(listed.error)) return false;
    }
    const targets = listed.success
      ? [
          ...listed.data
            .filter((c) => c.parentId === categoryId)
            .map((c) => c.id),
          categoryId,
        ]
      : [];
    if (!spend(budget, targets.length + 1)) return false;
    for (const channelId of targets) {
      const deleted = await deleteChannel(env, channelId);
      if (!deleted.success) {
        noteFailure(budget, deleted.error);
        logger.warn`作成途中のチャンネルを削除できません: ${channelId} ${deleted.error}`;
        return false;
      }
    }
  }
  const removed = await deleteStaleCreation(
    env,
    record.session_id,
    staleBefore,
  );
  return removed.success;
};
