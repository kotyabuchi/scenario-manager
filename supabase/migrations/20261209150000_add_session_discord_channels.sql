-- セッションごとに Discord Bot が作成したカテゴリ・チャンネルの記録
-- Bot Worker が service role で読み書きする。RLS を有効にしてポリシーは作らない。
CREATE TABLE IF NOT EXISTS public.session_discord_channels (
  session_id varchar(26) PRIMARY KEY NOT NULL
    REFERENCES public.game_sessions(game_session_id) ON DELETE CASCADE,
  guild_id varchar(32) NOT NULL
    REFERENCES public.discord_guilds(guild_id) ON DELETE CASCADE,
  category_id varchar(32),
  template_id varchar(32) NOT NULL,
  is_ready boolean NOT NULL DEFAULT false,
  channels jsonb NOT NULL DEFAULT '[]'::jsonb,
  delete_after timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.session_discord_channels IS 'Discord Bot がセッション用に作成したチャンネル';
COMMENT ON COLUMN public.session_discord_channels.category_id IS '作成したカテゴリのID。作成中は NULL';
COMMENT ON COLUMN public.session_discord_channels.is_ready IS 'false は作成中（二重作成を防ぐロック）。作成完了で true';
COMMENT ON COLUMN public.session_discord_channels.channels IS '子チャンネルの一覧 [{channel_id, name, audience, slot, assigned_discord_user_id}]';
COMMENT ON COLUMN public.session_discord_channels.delete_after IS 'この日時を過ぎたら Cron でチャンネルを削除する。NULL なら削除予定なし';

ALTER TABLE public.session_discord_channels ENABLE ROW LEVEL SECURITY;
