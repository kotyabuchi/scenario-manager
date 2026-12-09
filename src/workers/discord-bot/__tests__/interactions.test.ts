import {
  type APIInteraction,
  ApplicationCommandOptionType,
  ApplicationCommandType,
  InteractionResponseType,
  InteractionType,
  MessageFlags,
} from 'discord-api-types/v10';
import { describe, expect, it, vi } from 'vitest';

import { routeInteraction } from '../interactions';

import { err, ok, type Result } from '@/types/result';

import type { SaveGuildSettings } from '../guildRepository';

type SetupOptions = { channelId?: string; reminder?: boolean };

/** /setup の Interaction を組み立てる（テストで使うフィールドのみ） */
const buildSetupInteraction = (
  { channelId = 'channel-1', reminder }: SetupOptions = {},
  overrides: Record<string, unknown> = {},
): APIInteraction => {
  const options: unknown[] = [
    {
      name: 'notify_channel',
      type: ApplicationCommandOptionType.Channel,
      value: channelId,
    },
  ];
  if (reminder !== undefined) {
    options.push({
      name: 'reminder',
      type: ApplicationCommandOptionType.Boolean,
      value: reminder,
    });
  }
  return {
    type: InteractionType.ApplicationCommand,
    guild_id: 'guild-1',
    // ManageGuild（0x20）を持つメンバー
    member: { user: { id: 'user-1' }, permissions: '32' },
    data: { name: 'setup', type: ApplicationCommandType.ChatInput, options },
    ...overrides,
  } as unknown as APIInteraction;
};

const createSaveMock = (result: Result<void> = ok(undefined)) =>
  vi.fn<SaveGuildSettings>().mockResolvedValue(result);

describe('routeInteraction', () => {
  it('PING には PONG を返す', async () => {
    const saveGuildSettings = createSaveMock();
    const response = await routeInteraction(
      { type: InteractionType.Ping } as APIInteraction,
      { saveGuildSettings },
    );
    expect(response).toEqual({ type: InteractionResponseType.Pong });
    expect(saveGuildSettings).not.toHaveBeenCalled();
  });

  it('未知のコマンドには本人にだけ見えるエラーを返す', async () => {
    const response = await routeInteraction(
      {
        type: InteractionType.ApplicationCommand,
        data: { name: 'unknown', type: ApplicationCommandType.ChatInput },
      } as unknown as APIInteraction,
      { saveGuildSettings: createSaveMock() },
    );
    expect(response).toMatchObject({
      data: { flags: MessageFlags.Ephemeral },
    });
  });
});

describe('/setup', () => {
  it('reminder 省略時はリマインド設定を保存対象に含めない（既存値を維持）', async () => {
    const saveGuildSettings = createSaveMock();
    const response = await routeInteraction(buildSetupInteraction(), {
      saveGuildSettings,
    });
    expect(saveGuildSettings).toHaveBeenCalledWith({
      guild_id: 'guild-1',
      notify_channel_id: 'channel-1',
      configured_by_discord_id: 'user-1',
    });
    expect(response).toMatchObject({
      type: InteractionResponseType.ChannelMessageWithSource,
      data: { flags: MessageFlags.Ephemeral },
    });
  });

  it('reminder=false を指定すると無効で保存する', async () => {
    const saveGuildSettings = createSaveMock();
    await routeInteraction(buildSetupInteraction({ reminder: false }), {
      saveGuildSettings,
    });
    expect(saveGuildSettings).toHaveBeenCalledWith(
      expect.objectContaining({ is_reminder_enabled: false }),
    );
  });

  it('サーバー外（guild_id なし）では保存しない', async () => {
    const saveGuildSettings = createSaveMock();
    await routeInteraction(buildSetupInteraction({}, { guild_id: undefined }), {
      saveGuildSettings,
    });
    expect(saveGuildSettings).not.toHaveBeenCalled();
  });

  it('サーバー管理権限が無いメンバーは保存できない', async () => {
    const saveGuildSettings = createSaveMock();
    const response = await routeInteraction(
      buildSetupInteraction(
        {},
        // SendMessages（0x800）のみ
        { member: { user: { id: 'user-2' }, permissions: '2048' } },
      ),
      { saveGuildSettings },
    );
    expect(saveGuildSettings).not.toHaveBeenCalled();
    expect(response).toMatchObject({
      data: { content: expect.stringContaining('権限') },
    });
  });

  it('Administrator 権限なら保存できる', async () => {
    const saveGuildSettings = createSaveMock();
    await routeInteraction(
      buildSetupInteraction(
        {},
        { member: { user: { id: 'user-3' }, permissions: '8' } },
      ),
      { saveGuildSettings },
    );
    expect(saveGuildSettings).toHaveBeenCalledOnce();
  });

  it('保存に失敗したら失敗メッセージを返す', async () => {
    const saveGuildSettings = createSaveMock(err(new Error('db down')));
    const response = await routeInteraction(buildSetupInteraction(), {
      saveGuildSettings,
    });
    expect(response).toMatchObject({
      data: { content: expect.stringContaining('失敗') },
    });
  });
});
