# Discord Bot（シナプレ管理くん）

## Context

シナプレ管理くん（Next.js 16 + OpenNext on Cloudflare Workers / Supabase）に Discord Bot を追加する。
ログインは Supabase の Discord OAuth で、`users.discord_account_id` に Discord のユーザーIDが既に紐づいている。

要件（2026-12-09 ユーザー回答）:

- 新着シナリオの通知
- セッションが迫っていることの通知
- 日程確定・スケジュール提出のリマインド
- **アプリでセッションを作成したとき、テンプレートに沿ったチャンネル（カテゴリ＋テキスト/ボイス）を Discord サーバーに自動作成する**（Discord からのセッション作成コマンドより優先）
- 自分のサーバー以外にも導入してもらう（マルチサーバー前提）
- 予算は可能な限り無料。Bot トークンは取得済み

チャンネルテンプレートの実例（ユーザー提供のスクリーンショットより）:

```
[12/19,20]シナリオ名（GM名など）   ← カテゴリ。先頭に開催日
├ # 一般
├ # 共通情報
├ # hoナイフ-／-美しきルルル      ← HO（ハンドアウト）ごとの個別チャンネル
├ # hoフォーク／-勤勉のルパ
├ # 観戦
├ # 解説
├ (VC) 全体会議
└ (VC) 密談場所1

[12/19,28]別シナリオ
├ # 一般 / # 共通情報 / # 日程調整
├ # pc1 〜 # pc4                    ← PC番号ごとの個別チャンネル
└ (VC) 全体会議
```

## 決定事項

| 項目 | 方針 | 理由 |
|------|------|------|
| Bot の受信方式 | **HTTP Interactions（Webhook）**。Gateway（常駐 WebSocket）は使わない | 要件はすべて「スラッシュコマンド/ボタンを HTTP で受ける」か「Bot から REST で送る」で実現できる。常駐サーバー不要で Workers の無料枠に収まる |
| デプロイ先 | **Cloudflare Workers に Bot 専用 Worker を新設**（`src/workers/discord-bot/`）。既存の Next.js Worker とは分ける | OpenNext が生成する Worker に `scheduled` ハンドラや Interactions の受け口を混ぜるとビルド/デプロイが複雑になる。Bot トークンも Bot Worker だけに閉じ込められる |
| 定期実行 | Bot Worker の **Cron Triggers**（1本、例: 10分ごと）で全通知をまとめて判定 | 無料プランの Cron Triggers は**アカウントあたり5本**。1本に集約して枠を残す |
| アプリ → Bot の呼び出し | **Service Binding**（Next.js Worker の `env.DISCORD_BOT`）で Bot Worker を呼ぶ | 公開 URL を経由せず、Bot トークンを Next.js 側に置かずに済む |
| 署名検証 | Workers の Web Crypto（`Ed25519`）で Discord の署名を検証。外部ライブラリは使わない | Workers が Ed25519 の verify をサポート済み |
| DB アクセス | Bot Worker は Supabase に **service role キー**で接続（Workers secret） | Cron には利用者のセッションがないため RLS を通せない。代わりに Bot 側のクエリを最小権限の RPC に限定する |
| マルチサーバー | `discord_guilds`（導入サーバーと通知先チャンネル）、`session_discord_channels`（作成したチャンネルの記録）を新設 | サーバーごとに通知先とテンプレートが違うため |
| 作成先サーバーの選択 | セッション作成画面で「Bot 導入済み かつ 作成者がそのサーバーで『チャンネルの管理』権限を持つ」サーバーだけを候補に出す。判定は Bot が `GET /guilds/{id}/members/{user}` で行う | 追加の OAuth スコープ（`guilds`）なしで判定できる。権限のない人が他人のサーバーにチャンネルを作れないようにする |
| 個別チャンネル（HO/PC）の権限 | 作成時は GM のみ閲覧可。参加者が **CONFIRMED になった時点**で該当チャンネルに閲覧権限を付与 | 募集中は参加者が確定していないため |
| カテゴリ名の日付 | 作成時は日付なし（または「[日程調整中]」）。**日程確定時にリネーム**して `[12/19,20]` 形式にする | 作成時点では開催日が決まっていない |
| 個人宛て通知 | Discord DM。DM できないユーザー（Bot と共通サーバーなし・DM 拒否）はアプリ内通知（既存 `notifications`）にフォールバック | Bot からの DM は共通サーバーがないと失敗することが多い（要実地確認）。Discord も一斉 DM は非推奨としている |
| 失敗時の扱い | チャンネル作成に失敗してもセッション作成自体は成功させ、画面に「チャンネル作成を再試行」を出す | Discord 側の障害や権限不足でセッション作成をブロックしない |

### 無料枠の見積もり（Workers Free）

| 制限 | 値 | 本計画での使用量 |
|------|----|----------------|
| リクエスト | 100,000/日 | コマンド・Cron・Service Binding 合計で数百〜数千/日の想定 |
| CPU 時間 | 10ms/呼び出し（Cron も同じ） | 署名検証と JSON 組み立てのみ。DB・Discord の待ち時間は CPU に含まれない |
| サブリクエスト | 50/呼び出し | チャンネル作成は 1 セッションあたり約10〜15回で収まる。**Cron の通知は1回あたり最大40件程度に制限**し、残りは次回に回す |
| Cron Triggers | 5/アカウント | 1本使用 |

> 導入サーバー数や通知件数が増えて 50 サブリクエスト/回 を常時超えるようになったら、Cloudflare Queues への分割を検討する（Batch 3 の外）。

## 前提条件

- 環境: Discord Developer Portal のアプリ（Bot トークン、Public Key、Application ID）。テスト用 Discord サーバー
- 環境: Cloudflare アカウント（既存の Next.js と同じアカウント）
- 事前実装: なし

---

## Batch 1: Bot の土台

Bot Worker を立て、Discord からの受け口・コマンド登録・サーバー初期設定を作る。

### Step 1-1. Bot Worker の雛形

- 対象ファイル: `src/workers/discord-bot/wrangler.jsonc`, `src/workers/discord-bot/src/index.ts`
- `fetch`（Interactions / Service Binding）と `scheduled`（Cron）の2ハンドラを持つ
- secrets: `DISCORD_BOT_TOKEN`, `DISCORD_PUBLIC_KEY`, `DISCORD_APPLICATION_ID`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`
- `package.json` に `bot:dev` / `bot:deploy` スクリプトを追加（ルートの依存を共有し、ワークスペース化はしない）

### Step 1-2. 署名検証と Interactions ルーター

- 対象ファイル: `src/workers/discord-bot/src/verify.ts`, `src/workers/discord-bot/src/interactions.ts`
- `X-Signature-Ed25519` / `X-Signature-Timestamp` を検証、PING に PONG
- 3秒以内に返せない処理は deferred 応答（type 5）＋ `ctx.waitUntil` でフォローアップ

### Step 1-3. コマンド登録スクリプト

- 対象ファイル: `src/workers/discord-bot/scripts/registerCommands.ts`
- グローバルコマンドを `PUT /applications/{id}/commands` で一括登録

### Step 1-4. DB マイグレーション

- `discord_guilds`（guild_id, 新着通知チャンネル, リマインド有効/無効, 導入者の user_id）
- 型再生成（`/supabase-migrate`）

### Step 1-5. `/setup` コマンド

- 「サーバーの管理」権限を持つ人だけが実行可（`default_member_permissions`）
- 新着通知の投稿先チャンネル、リマインドの有効/無効を設定

### Review Checkpoint: Batch 1

- [ ] `pnpm check` 通過
- [ ] `pnpm vitest` 関連テスト通過（署名検証・ルーターのユニットテスト）
- [ ] `/review-diff` 実行
- [ ] 指摘修正
- [ ] レビュー通過後にコミット作成

## Batch 2: 通知（Cron）

### Step 2-1. Cron ハンドラと送信済み管理

- `discord_notification_log`（種別, 対象ID, 宛先, 送信日時）で二重送信を防ぐ
- 1回の実行で送る件数に上限を設け、残りは次回へ

### Step 2-2. 新着シナリオ通知

- 前回実行以降に追加された `scenarios` を、各サーバーの通知先チャンネルに Embed で投稿

### Step 2-3. セッション直前通知

- `scheduled_at` が 24時間前・1時間前 になったセッションを、作成済みチャンネル（`session_discord_channels` の「一般」）に投稿。チャンネルがなければ参加者に DM

### Step 2-4. 日程確定・スケジュール提出リマインド

- 「スケジュール提出リマインド」: `schedule_phase = ADJUSTING` で、CONFIRMED 参加者のうち空き時間未提出の人に DM
- 「日程確定リマインド」: 全員提出済みなのに一定期間 `ADJUSTING` のままのセッションの GM に DM
- 文言は `terminology.md`（スケジュール＝参加者の空き時間 / 日程＝セッション開催日時）に従う

### Review Checkpoint: Batch 2

- [ ] `pnpm check` 通過
- [ ] `pnpm vitest` 関連テスト通過（通知対象の抽出ロジック）
- [ ] `/review-diff` 実行
- [ ] 指摘修正
- [ ] レビュー通過後にコミット作成

## Batch 3: セッション作成時のチャンネル自動作成

### Step 3-1. テンプレートの構成と展開

- 既定テンプレートはコード内の定数として数種類持つ（DB テーブルは作らない）
- テンプレート構成: カテゴリ名の書式、チャンネル一覧（種別 text/voice、名前、役割 `common` / `per_player` / `spectator`）
- `per_player` は「PC1〜PCn」で展開（n はセッションの募集人数）
- 展開ロジックは純関数にしてユニットテスト

### Step 3-2. Bot Worker: チャンネル作成 API（Service Binding 経由）

- マイグレーション: `session_discord_channels`（session_id, guild_id, カテゴリID, 子チャンネルID と役割の対応, 削除予定日時）

- `POST /internal/sessions/{id}/channels`: カテゴリ作成 → 子チャンネル作成 → `session_discord_channels` に保存
- 権限: カテゴリは GM＋Bot のみ閲覧、`common` は参加者に付与、`per_player` は該当参加者のみ
- 必要な Bot 権限: チャンネルの管理、ロールの管理（権限上書きのため）、メッセージ送信

### Step 3-3. 作成先サーバーの候補取得

- `GET /internal/users/{discordId}/guilds`: Bot 導入済みサーバーのうち、そのユーザーが「チャンネルの管理」権限を持つものを返す

### Step 3-4. セッション作成フォームへの組み込み

- 対象: `src/app/(main)/sessions/new/`（フォームに「Discord チャンネルを作成する」＋サーバー・テンプレート選択を追加）
- 作成成功後に Service Binding で Bot を呼ぶ。失敗時はセッション詳細に「再試行」ボタン
- 作成したカテゴリへのリンクを既存の `session_links`（`link_type = DISCORD`）にも登録

### Step 3-5. 状態変化への追従

- 参加者が CONFIRMED になったら、該当チャンネルに閲覧権限を付与
- 日程確定時にカテゴリ名を `[12/19,20]シナリオ名` 形式にリネーム
- セッション完了・中止時はチャンネルを**削除**する（2026-12-09 決定）。誤操作で消えると戻せないため、完了/中止から猶予期間（既定7日）をおいて Cron で削除し、削除予定日を「一般」チャンネルに事前告知する
- 将来: 削除前にログをアプリ側へアーカイブできるようにする（容量を食うため有料機能の候補。本計画の範囲外）

### Review Checkpoint: Batch 3

- [ ] `pnpm check` 通過
- [ ] `pnpm vitest` 関連テスト通過
- [ ] `/review-diff` 実行
- [ ] 指摘修正
- [ ] レビュー通過後にコミット作成

---

## 確定事項（2026-12-09 ユーザー回答）

1. テンプレート: 最初は**既定テンプレート数種から選ぶだけ**。アプリ上での編集は後回し
2. 個別チャンネル名: **「PC1」形式**を既定（HO 名形式は後回し）
3. セッション終了後: **削除**（猶予期間あり）。アーカイブ機能は将来の有料機能候補

## 未決事項

1. 観戦者（SPECTATOR）に見せるチャンネルの範囲（既定案: 観戦・解説・全体会議のみ）
2. DM の実地確認: Bot と共通サーバーがないユーザーへの DM 可否

## ファイル一覧

### 新規ファイル

| ファイル | 用途 |
|---------|------|
| `src/workers/discord-bot/wrangler.jsonc` | Bot Worker 設定（Cron、secrets） |
| `src/workers/discord-bot/src/index.ts` | エントリ（fetch / scheduled） |
| `src/workers/discord-bot/src/verify.ts` | Ed25519 署名検証 |
| `src/workers/discord-bot/src/interactions.ts` | スラッシュコマンドのルーティング |
| `src/workers/discord-bot/src/commands/setup.ts` | `/setup` |
| `src/workers/discord-bot/src/notifications/*.ts` | 各通知 |
| `src/workers/discord-bot/src/channels/*.ts` | テンプレート展開・チャンネル作成 |
| `src/workers/discord-bot/scripts/registerCommands.ts` | コマンド登録 |
| `supabase/migrations/*_discord_bot.sql` | Bot 用テーブル |

### 変更ファイル

| ファイル | 変更内容 |
|---------|---------|
| `wrangler.jsonc` | Service Binding `DISCORD_BOT` を追加 |
| `package.json` | `bot:dev` / `bot:deploy` / `bot:register` スクリプト |
| `src/app/(main)/sessions/new/*` | Discord チャンネル作成オプション |
| `src/db/types.ts` | 型再生成 |

## 検証方法

### 自動テスト

```bash
pnpm vitest src/workers/discord-bot
```

### 手動テスト

- [ ] テスト用サーバーに Bot を招待し、`/setup` で通知先を設定できる
- [ ] Developer Portal で Interactions Endpoint URL の保存（PING 検証）が通る
- [ ] アプリでセッション作成 → テスト用サーバーにテンプレート通りのカテゴリとチャンネルができる
- [ ] 参加者を確定 → その人だけが自分の PC チャンネルを見られる
- [ ] 日程確定 → カテゴリ名に日付が入る
- [ ] シナリオ追加 → 次の Cron で通知先チャンネルに投稿される
- [ ] `wrangler tail` で CPU 時間とサブリクエスト数が無料枠内に収まっている

## 参考

- [Workers の制限](https://developers.cloudflare.com/workers/platform/limits/)
- [Workers Web Crypto（Ed25519）](https://developers.cloudflare.com/workers/runtime-apis/web-crypto/)
- [Discord User リソース（Create DM）](https://docs.discord.com/developers/resources/user)
