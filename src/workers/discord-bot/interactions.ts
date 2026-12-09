import {
  type APIInteraction,
  type APIInteractionResponse,
  ApplicationCommandType,
  InteractionResponseType,
  InteractionType,
} from 'discord-api-types/v10';

import { SETUP_COMMAND_NAME } from './commands/definitions';
import { handleSetupCommand } from './commands/setup';
import { ephemeral } from './responses';

import type { SaveGuildSettings } from './guildRepository';

/** ハンドラが使う外部依存（テストで差し替える） */
type InteractionDeps = {
  saveGuildSettings: SaveGuildSettings;
};

const UNKNOWN_COMMAND_RESPONSE = ephemeral('未対応のコマンドです。');

/**
 * 署名検証済みの Interaction を種類・コマンド名で振り分ける
 */
export const routeInteraction = async (
  interaction: APIInteraction,
  deps: InteractionDeps,
): Promise<APIInteractionResponse> => {
  if (interaction.type === InteractionType.Ping) {
    return { type: InteractionResponseType.Pong };
  }
  if (
    interaction.type === InteractionType.ApplicationCommand &&
    interaction.data.type === ApplicationCommandType.ChatInput
  ) {
    // data.type の絞り込みが interaction 本体へ伝播しないため、ここで型を確定させる
    const chatInput = { ...interaction, data: interaction.data };
    if (chatInput.data.name === SETUP_COMMAND_NAME) {
      return handleSetupCommand(chatInput, deps.saveGuildSettings);
    }
  }
  return UNKNOWN_COMMAND_RESPONSE;
};

export type { InteractionDeps };
