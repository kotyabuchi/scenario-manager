# シナリオ詳細のモック準拠リデザイン（右ペイン）

## Context

シナリオ詳細（2ペインの右側 `@detail/(.)[id]` と単独ページ `/scenarios/[id]`）を、モック `docs/redegins/green-tone/mock/scenario-detail.mock.html` の `<main class="panel">`（231〜362行）と、そのサンプルデータ（408〜430行）に合わせる。左のコンパクト一覧は完了済みなので触らない。

現状の詳細は「主カード（サムネ＋メタ＋概要）＋セクションカード群」の構成で、目次は単独ページの外側（172px列）にしかない。モックは1枚のパネルの中に本文（article）と右の固定列（目次＋次回の開催）を並べる。本文の順序は、ヒーロー画像 → タイトル・メタ → 操作ボタン → 数値カード4枚 → 概要 → 基本情報 → タグ → レビュー → 関連セッション。プレイ動画は残し、関連セッションの後ろに同じ見た目で置く。

配布の価格の表示は後回しにする（本番の OpenNext の `incrementalCache` が `dummy` で、1日キャッシュが効かないため）。今回は配布元の名前だけを出し、価格の取得（旧 Batch 3）は別の作業とする。Batch 3 は欠番。

## 決定事項

| 項目 | 方針 | 理由 |
|------|------|------|
| パネルの面 | `ScenarioDetailPanel` の最上位を `bg.panel`＋白の内側ヘアライン＋角丸7（一覧パネル `ScenarioListPanel/styles.ts` の `panel` と同じ）にする。余白は広い時40px相当・狭い時は縮める。`layout.tsx` / `scenarios/styles.ts` のスクロール領域と端揃えは変えない | 直前に一覧と端を揃えたレイアウトを壊さない。面は中身側に持たせる |
| 2カラムの切り替え | パネル外枠（余白なし）に `containerName: 'scenario-detail'` を付け、外枠幅920px以上で「本文 1fr＋右列280px（間隔48px相当）」、未満では右列を出さない | 1440pxの画面では詳細列が約968px（表示）、1360pxでは約888px（非表示）。本文が約480px未満にならない |
| 狭い時の目次 | 既存の下から開く目次（`ScenarioDetailToc` の mobile 版）をパネル内の先頭に置き、同じコンテナクエリで「右列が無い時だけ」表示する。ページ側・`@detail` 側で目次を描く処理はやめる | 表示条件を1つのコンテナ基準にそろえる |
| 狭い時の次回の開催 | 右列ごと出さない。関連セッションの先頭行が今後の日程を強調表示するので情報は欠けない | 同じ見出しを2つ持たない（E2Eのstrict違反とa11yの重複を避ける） |
| 戻る・閉じる | 右ペインの「閉じる」「シナリオ一覧に戻る」は削除する。2ペインでは左のミニ一覧の「一覧に戻る」で閉じる。詳細を開いた時のフォーカスは h1（`tabIndex={-1}`）へ移す | ユーザー決定（モックどおり）。フォーカスの移し先を失わないようにする |
| 主ボタン | 「このシナリオで募集する」（`/sessions/new?scenarioId=` へのリンク。未ログイン時のログイン案内も現行どおり）。アイコンは Megaphone | モックどおり。既存のセッション作成導線を使う |
| お気に入り・プレイ済み | どちらも `aria-pressed` 付きのトグルで、ラベルは固定（「お気に入り」「プレイ済み」）。楽観的更新。プレイ済み用に `togglePlayedForCurrentUserAction` を追加 | 押し状態でアクセシブル名を変えない。お気に入りと同じ作り |
| 配布ページ | アイコンだけのリンク（`aria-label="配布ページを開く"`、別タブ、`rel="noopener noreferrer"`）。`distributeUrl` がある時だけ | モックどおり |
| 数値カード | プレイ人数（`formatPlayerCount`）・想定時間（`formatPlaytime`）・平均評価（小数1桁、無ければ「—」）・プレイ済み（「n人」）。`<dl>` で組む | モックどおり。`dt`/`dd` で意味を持たせる |
| 基本情報 | システム／ハンドアウト（HOなし・公開HO・秘匿HO）／配布／作者／登録日の5項目だけ。タイルは `bg.sunken` | ユーザー決定。ロスト率等は列が無いので出さない |
| 配布の表示 | 出典は `distributeUrl` のホストで判定（booth.pm→BOOTH、talto.cc→TALTO、それ以外→「外部サイト」）。URLが無ければタイルを出さない。価格は出さない（後回し） | 手動登録でも BOOTH の URL なら BOOTH と分かる |
| レビューの役割 | `user_reviews.session_id` → `game_sessions.keeper_id === user_id` なら GM、それ以外は PL、セッションが無ければ役割なし。表示は「PL」「GM」 | ユーザー決定。アプリ全体の用語「GM」にそろえる |
| 関連セッション | `CANCELLED` 以外。`visibility = 'PUBLIC'` は誰にでも出す。それ以外（`FOLLOWERS_ONLY`）は、終了したものも含め、閲覧者がそのセッションの GM（`keeper_id`）か参加者（`session_participants`）の時だけ出す。未ログインでは公開のものだけ。並びは「今後の日程（昇順）→日程未定の未完了→過去（降順）」で最大10件。行全体がセッション詳細へのリンク（中のGMリンクは外す） | ユーザー決定。フォロー関係のテーブルはまだ無いので、「対象」は GM と参加者に限る。リンクの入れ子を避ける |
| 日付タイル | 今後の日程は `primary` 地、過去・未定は `bg.muted` 地。日程未定は「未定」 | モックどおり。用語は「日程」 |
| 次回の開催 | `RECRUITING` / `PREPARATION` / `IN_PROGRESS` のうち日程が現在（JST）以降で最も近いもの。時刻（無ければ「時間未定」）・「12月7日（土）」・「参加者 n / max人」と進捗バー（max=0 は「n人」だけでバー無し）。無ければカードごと出さない | ユーザー決定 |
| 参加者数 | `sessions/adapter.ts` と同じ式（`max_participant_count - remaining_seat_count`、max=0 は参加者行の件数） | 画面間で数字を揃える |
| プレイ済み人数 | `user_scenario_preferences` の `is_played = true` を `count: 'exact', head: true` で数える | RLS 無効のテーブル。一覧の件数取得と同じ書き方 |
| 目次 | 概要（説明文がある時）・基本情報・タグ（タグがある時）・レビュー・関連セッション・プレイ動画。アンカーIDは `overview` `info` `tags` `reviews` `sessions` `videos` | 本文の順。`comments` は `reviews` に改名し、ReviewSection 内の重複 `id="reviews"` は消す |
| 目次の見た目 | `SectionToc` に `appearance: 'rows'` を追加（選択中=`bg.card` の面だけ、境界線・斜線なし。他は透明地＋ホバー `bg.hover`＋下線ラベル）。セッション詳細の既定の見た目は変えない | 一覧の選択行（`ScenarioCompactPane/styles.ts` の `row`）と揃える。共通部品はバリアントで分ける |
| 見出し | h1=シナリオ名、h2=概要／基本情報／タグ／レビュー（件数バッジ付き）／関連セッション／プレイ動画／目次／次回の開催。各 section は `aria-labelledby` | モックどおり。「シナリオ概要」「コメント」は改名 |
| レビューの既存機能 | 並び替え・非表示コメントのスイッチ・ネタバレ開閉・編集／非表示の操作は残し、カードの見た目（イニシャルのアバター、名前、★点数、役割バッジ、本文）をモックに寄せる | 機能を黙って削らない |
| サーバー側の共通化 | `[id]/_components/ScenarioDetailView.tsx`（async Server Component）に、viewModel 取得・`notFound`・Server Action の bind をまとめ、`page.tsx` と `@detail/(.)[id]/page.tsx` の両方から使う | 2つのルートで同じ組み立てを重複させない |
| 色・寸法 | 生の色値は使わない。`bg.panel` `card.bg` `bg.sunken` `bg.muted` `border.paper` `primary.*` `overlay.light` `systemTint` などの既存トークンだけを使う。寸法も spacing トークン（PandaCSS MCP の `get_tokens` で確認） | styling-rules.md |

## 前提条件

- 環境: 開発サーバーは 3000 番。E2E は `pnpm test:e2e`（3100）。
- データ: スキーマ変更なし。`game_sessions.keeper_id` / `max_participant_count` / `remaining_seat_count` / `schedule_date` / `scheduled_at` / `visibility` と `user_scenario_preferences.is_played` を使う。
- 事前実装: 左のコンパクト一覧と2ペインの端揃え（c8d73dd）が完了していること。
- オーケストレータの作業（Batch 0）が終わってから Codex に渡す。

---

## Batch 0: 事前確認（オーケストレータ、Codex には渡さない）

### Step 0-1. 幅の実測

- `pnpm dev` で 1360 / 1440 / 1920 の画面幅の時の `section[aria-label="シナリオ詳細"]` の幅を測り、920px のしきい値で「1440で右列あり／1360で右列なし」になることを確かめる。ずれていたら決定事項のしきい値を直してから渡す。

---

## Batch 1: 関連セッションと次回の開催のデータ

### Step 1-1. 型と取得

- 対象ファイル: `src/app/(main)/scenarios/[id]/interface.ts`, `src/app/(main)/scenarios/[id]/adapter.ts`
- 変更内容:
  - `SessionWithKeeper` を `gameSessionId` `sessionName` `sessionPhase` `keeper` `participantCount` `maxParticipantCount: number | null`（0 は null）`schedule: SessionScheduleRow | null` にする。`scenarioId` `createdAt` `updatedAt` `scheduleDate` は使っていなければ削除する。
  - `getScenarioSessions(scenarioId, viewerUserId: string | null)`: `session_phase != 'CANCELLED'`。公開範囲は決定事項どおり（`PUBLIC` は全員、それ以外は閲覧者が `keeper_id` か `session_participants` にいる時だけ。`viewerUserId` が null なら `PUBLIC` だけ）。DB の or 条件で書けない部分は、取得後に参加者の行と突き合わせて絞る。`schedule_date` `scheduled_at` `max_participant_count` `remaining_seat_count` を取る。日程は `toSessionSchedule([], schedule_date ?? scheduled_at)[0] ?? null`（`src/lib/sessionSchedule.ts`）。参加者数は `sessions/adapter.ts` と同じ式。取得は最大20件。並べ替えと10件への切り詰めは Step 1-2 の純関数で行う。

### Step 1-2. 並び替えと次回の開催（純関数）

- 対象ファイル: `src/app/(main)/scenarios/[id]/relatedSessions.ts`（新規）, `src/app/(main)/scenarios/[id]/__tests__/relatedSessions.test.ts`（新規）, `src/lib/sessionSchedule.ts`, `src/lib/__tests__/sessionSchedule.test.ts`
- 変更内容:
  - `sortRelatedSessions(sessions, now)`: 今後（JSTの日時が now 以降）→ 日程未定の未完了 → 過去、の順。今後は昇順、過去は降順で最大10件。
  - `isUpcomingSession(session, now)` と `pickNextSession(sessions, now)`: 対象フェーズ（RECRUITING / PREPARATION / IN_PROGRESS）で今後の最も近いもの。無ければ null。
  - `sessionSchedule.ts` に `formatSessionDateLong(date)`（「12月7日（土）」）を追加する。
  - テスト: 境界（ちょうど now）、時刻なし（日付だけ）、CANCELLED / COMPLETED の除外、未定、max=0。

### Step 1-3. viewModel と仮データ

- 対象ファイル: `src/app/(main)/scenarios/[id]/viewModel.ts`, `src/app/(main)/scenarios/[id]/_components/ScenarioDetailPanel/fixtures.ts`, `src/app/(main)/scenarios/_components/ScenarioTwoPane.stories.tsx`, `src/app/(main)/scenarios/[id]/_components/SessionSection.stories.tsx`, `src/app/(main)/scenarios/[id]/__tests__/adapter.test.ts`
- 変更内容:
  - viewModel は `sortRelatedSessions` を通した `sessions` と `nextSession: SessionWithKeeper | null` を返す（`now` は `new Date()`）。
  - fixtures に今後・過去・未定のセッション例を追加し、型変更に合わせて stories を直す。
  - adapter.test の「COMPLETEDのセッションのみ取得できる」を「CANCELLED を含まない」「未ログインでは PUBLIC だけ」「FOLLOWERS_ONLY は GM・参加者にだけ出る」に書き換える。

### Review Checkpoint: Batch 1

- [ ] `pnpm check` 通過
- [ ] `pnpm vitest` 関連テスト通過
- [ ] `pnpm build`（型検査）通過
- [ ] `/review-diff` 実行
- [ ] 指摘修正
- [ ] レビュー通過後にコミット作成

## Batch 2: レビューの役割・プレイ済み人数・プレイ済み操作

### Step 2-1. レビューの役割

- 対象ファイル: `interface.ts`, `adapter.ts`
- 変更内容: `ReviewWithUser` に `role: 'PL' | 'GM' | null` を追加する。`getScenarioReviews` の select に `session:game_sessions(keeper_id)` を足し、セッションが無ければ null、`keeper_id === user_id` なら GM、それ以外は PL。

### Step 2-2. プレイ済み人数

- 対象ファイル: `adapter.ts`, `viewModel.ts`
- 変更内容: `getScenarioPlayedCount(scenarioId)`（`is_played = true` の head count）。viewModel に `playedCount: number` を追加する（失敗時は 0）。DB 読み取りは既存どおり順に実行する。

### Step 2-3. プレイ済み操作

- 対象ファイル: `actions.ts`
- 変更内容: `toggleFavoriteForCurrentUserAction` と同じ形で `togglePlayedForCurrentUserAction(scenarioId)` を追加する（操作時点の認証でユーザーを確定し、失敗時は例外を投げる）。

### Step 2-4. テストと仮データ

- 対象ファイル: `__tests__/adapter.test.ts`, `fixtures.ts`, `ReviewSection.stories.tsx`
- 変更内容: 役割（GM / PL / なし）とプレイ済み人数の統合テストを既存のテストデータの作り方で追加する。fixtures のレビューに役割を足す。

### Review Checkpoint: Batch 2

- [ ] `pnpm check` / `pnpm vitest` / `pnpm build` 通過
- [ ] `/review-diff`（ファイル数 > 5 または変更行数 > 100 の場合）
- [ ] レビュー通過後にコミット作成

## Batch 4: ヒーローと操作ボタン

新しい部品は Storybook で先に作る。この Batch ではまだパネルに組み込まない。

### Step 4-1. トグルのフック

- 対象ファイル: `[id]/_components/ScenarioDetailPanel/usePreferenceToggle.ts`（新規）
- 変更内容: `useOptimistic` と `useTransition` で、`{ value, onToggle, isLoggedIn, loginMessage }` から `{ pressed, isPending, hasError, toggle }` を返す。未ログインなら `useAuthPrompt` で案内する。お気に入りとプレイ済みの2か所で使う。

### Step 4-2. ScenarioDetailActions

- 対象ファイル: `ScenarioDetailActions.tsx`（新規・client）, `ScenarioDetailActions.stories.tsx`（新規）, `ScenarioDetailActions.test.tsx`（新規）
- 変更内容: 主ボタン「このシナリオで募集する」（`Button asChild` ＋ `Link`。未ログイン時は returnTo 付きの案内）、お気に入り、プレイ済み、配布ページのアイコンリンク。失敗時は `Alert`（お気に入り／プレイ済みそれぞれの文言）。
- Stories: 既定、お気に入り済み、プレイ済み、処理中、失敗、未ログイン、配布 URL なし。

### Step 4-3. ScenarioDetailHero

- 対象ファイル: `ScenarioDetailHero.tsx`（新規）, `ScenarioDetailHero.stories.tsx`（新規）, `ScenarioDetailPanel/styles.ts`
- 変更内容: 高さ200px相当・大きい角丸の画像（`next/image` の fill / cover。無ければ `systemTint` ＋ システム色）。左下にシステム名のラベル（`overlay.light` 地）。h1＋メタ行「作者: X ・ YYYY年M月 登録」（作者が無ければ登録だけ。日付は JST）。その下に actions を受け取る枠。
- Stories: 既定、画像なし、作者なし、長いタイトル。

### Review Checkpoint: Batch 4

- [ ] `pnpm check` / `pnpm vitest` / `pnpm build` 通過
- [ ] `/review-diff`
- [ ] コミット作成

## Batch 5: 数値カードと基本情報

### Step 5-1. ScenarioStats

- 対象ファイル: `ScenarioStats.tsx`（新規）, `ScenarioStats.stories.tsx`（新規）, `ScenarioDetailPanel/styles.ts`
- 変更内容: `<dl>` のグリッド（`repeat(auto-fit, minmax(150px, 1fr))` 相当）。各カードは `card.bg`＋`border.paper`。人数・時間・評価・プレイ済み人数。
- Stories: 既定、評価なし、人数・時間未設定、0人。

### Step 5-2. 配布の表示と基本情報

- 対象ファイル: `[id]/distribution.ts`（新規。`getDistributionSource(scenario)` → `{ label, url } | null`）, `[id]/__tests__/distribution.test.ts`（新規）, `ScenarioBasicInfo.tsx`（新規）, `ScenarioBasicInfo.stories.tsx`（新規）
- 変更内容:
  - `ScenarioBasicInfo` は `<dl>` のタイル（`bg.sunken`）でシステム・ハンドアウト・配布（出典名だけ）・作者・登録日を並べる。
  - ハンドアウトの文言は現 `ScenarioDetailHead` の `getHandoutText` を移す。
- Stories: 既定（BOOTH）、TALTO、外部サイト、配布 URL なし、作者なし、長い作者名。

### Review Checkpoint: Batch 5

- [ ] `pnpm check` / `pnpm vitest` / `pnpm build` 通過
- [ ] `/review-diff`
- [ ] コミット作成

## Batch 6: 目次・次回の開催・右列

### Step 6-1. SectionToc の rows バリアント

- 対象ファイル: `src/components/blocks/SectionToc/SectionToc.tsx`, `styles.ts`, `SectionToc.stories.tsx`, `SectionToc.test.tsx`
- 変更内容: `appearance: 'rows'` を追加する（決定事項の見た目）。既定と `surfaceLinks` は変えない。テストに `aria-current="location"` の確認を足す。

### Step 6-2. NextSessionCard

- 対象ファイル: `NextSessionCard.tsx`（新規）, `NextSessionCard.stories.tsx`（新規）
- 変更内容: `<section aria-labelledby>` で見出し「次回の開催」、時刻、日付（`formatSessionDateLong`）、「参加者 n / max人」、既存の `Progress`（bar）。カードは `card.bg`＋`border.paper`。セッション詳細へのリンクも付ける。
- Stories: 既定、時刻未定、上限なし（max=null）、満席。

### Step 6-3. ScenarioDetailAside

- 対象ファイル: `ScenarioDetailAside.tsx`（新規・client）, `ScenarioDetailAside.stories.tsx`（新規）, `ScenarioDetailPanel/styles.ts`
- 変更内容: sticky（top はパネル余白と同じ）の縦並び。見出し「目次」＋`SectionToc appearance="rows"`、`nextSession` がある時だけ `NextSessionCard`。
- Stories: 目次のみ、目次＋次回の開催。

### Review Checkpoint: Batch 6

- [ ] `pnpm check` / `pnpm vitest` 通過
- [ ] `/review-diff`
- [ ] コミット作成

## Batch 7: レビューセクション

### Step 7-1. ReviewSection の見た目

- 対象ファイル: `[id]/_components/ReviewSection.tsx`, `ReviewSection.stories.tsx`, `[id]/_components/styles.ts`
- 変更内容:
  - h2「レビュー」＋件数バッジ（`bg.muted`）。外側の section と `id` は呼び出し側に任せ、内側の `<section id="reviews">` を外して見出し要素だけにする（`aria-labelledby` 用の id は props で受け取る）。
  - 並び替えと非表示スイッチは見出しの行の右に置く。
  - カードは `card.bg`＋`border.paper`。イニシャルのアバター（画像があれば画像）、名前（ユーザーページへのリンク）、★点数、役割バッジ（`bg.sunken`、null なら出さない）、本文、ネタバレ開閉、編集／非表示。
- Stories: 既定、レビューなし（未プレイ／プレイ済み）、役割なし、長文、非表示中、自分のレビュー。

### Review Checkpoint: Batch 7

- [ ] `pnpm check` / `pnpm vitest` 通過
- [ ] `/review-diff`
- [ ] コミット作成

## Batch 8: 関連セッションとプレイ動画

### Step 8-1. SessionSection

- 対象ファイル: `SessionSection.tsx`, `SessionSection.stories.tsx`, `[id]/_components/styles.ts`
- 変更内容:
  - 見出し「関連セッション」。行は全体が `/sessions/[id]` へのリンクのカード。日付タイル（今後=`primary` 地／過去・未定=`bg.muted`、未定は「未定」）、卓名、メタ（今後:「GM: 名前 ・ 20:00〜」／過去:「GM: 名前 ・ n人参加」）、フェーズのバッジ（既存の `phaseBadgeVariant` と `SessionPhases` のラベル）、CaretRight。
  - 空状態の作成導線は残す。判定は `isUpcomingSession` を使う。
- Stories: 今後と過去の混在、セッションなし、未定、長い卓名、未ログイン。

### Step 8-2. VideoSection

- 対象ファイル: `VideoSection.tsx`, `VideoSection.stories.tsx`
- 変更内容: 見出し「プレイ動画」。カードの面・角丸・余白を関連セッションの行と揃える（ネタバレの切り替えは現行のまま）。見出し要素の id は props で受け取る。

### Review Checkpoint: Batch 8

- [ ] `pnpm check` / `pnpm vitest` 通過
- [ ] `/review-diff`
- [ ] コミット作成

## Batch 9: パネルの組み立てとルート

### Step 9-1. 目次の定義

- 対象ファイル: `[id]/sections.ts`, `[id]/__tests__/sections.test.ts`
- 変更内容: `SCENARIO_DETAIL_SECTION_IDS` を `overview` `info` `tags` `reviews` `sessions` `videos` にし、決定事項の順と表示条件で返す。テストも直す。

### Step 9-2. ScenarioDetailPanel

- 対象ファイル: `ScenarioDetailPanel.tsx`, `ScenarioDetailPanel/styles.ts`, `ScenarioDetailPanel/index.ts`, `ScenarioDetailPanel.test.tsx`, `[id]/_components/ScenarioDetailToc.tsx`
- 変更内容:
  - props に `sections` `playedCount` `nextSession` `onTogglePlayed` を追加する。`onClose` など閉じる・戻る用の props とその処理は削除する。
  - 構成は、外枠（`scenario-detail` コンテナ）→ 面 → [狭い時だけ目次ボタン] → 2カラム（article＋aside）。article の中は Hero(+Actions) → Stats → 概要 → hr → 基本情報 → タグ → hr → レビュー → 関連セッション → プレイ動画。
  - 開いた時のフォーカスは、閉じるボタンではなく h1（`tabIndex={-1}`）へ移す。
  - `ScenarioDetailToc` は mobile 専用にして `variant` を外し、表示条件を `scenario-detail` コンテナ920px未満にする。古い `mainCard` / `sectionsGrid` / `head_*` 系のスタイルは削除する。
  - テストは見出し名（概要・レビュー）、「このシナリオで募集する」、プレイ済みトグル（未ログインで案内・楽観的更新・失敗時の巻き戻し）、空状態、概要なしで目次から消える、を確認する。

### Step 9-3. サーバー側の共通ビューとルート

- 対象ファイル: `[id]/_components/ScenarioDetailView.tsx`（新規）, `[id]/page.tsx`, `@detail/(.)[id]/page.tsx`
- 変更内容: `ScenarioDetailView({ id, variant, returnTo })` が、viewModel 取得（閲覧者の利用者 ID を関連セッションの絞り込みに渡す）→ `notFound` → `getScenarioDetailSections` → 2つの Action の bind → `ScenarioDetailPanel` を描く。2つの page はこれを呼ぶだけにする（`@detail` は `InterceptedDetailPresence` で包む）。

### Review Checkpoint: Batch 9

- [ ] `pnpm check` / `pnpm vitest` / `pnpm build` 通過
- [ ] `/review-diff`（必須）
- [ ] コミット作成

## Batch 10: 片付け・ページの Story・E2E

### Step 10-1. 旧部品とスタイルの削除

- 対象ファイル: `ScenarioDetailHead.tsx` / `.stories.tsx` / `.test.tsx`（削除）, `[id]/styles.ts`（`pageLayout` の172px列・`desktopToc`・`tocSticky` を削除し、単独ページは中央寄せの1列に）, `scenarios/styles.ts`（`narrowOnlyToc` を削除）

### Step 10-2. ページ全体の Story

- 対象ファイル: `[id]/ScenarioDetailPage.stories.tsx`, `ScenarioDetailPanel.stories.tsx`, `_components/ScenarioTwoPane.stories.tsx`
- 変更内容: 実レイアウト（`PageStoryFrame` ＋ `ScenariosLayout`）で、既定・画像なし・レビューなし・セッションなし（次回の開催なし）・長文・未ログイン・プレイ済み、を PC とスマホで用意する。2ペインの Story は1440幅（右列あり）と1360幅（右列なし）。

### Step 10-3. E2E

- 対象ファイル: `e2e/pages/scenario-detail-page.ts`, `e2e/scenarios/detail.spec.ts`, `e2e/scenarios/routing.spec.ts`, `e2e/auth/scenario-detail-actions.spec.ts`
- 変更内容:
  - page object:
    - `reviewHeading` → `/レビュー/`。`overviewHeading`（概要）・`basicInfoHeading`・`nextSessionHeading` を追加する。
    - `playerCount` / `playTime` は本文に「n人」が複数出て strict 違反になるので、数値カードの `term`（「プレイ人数」「想定時間」）を基準にした locator に変える。
    - `createSessionLink` は「このシナリオで募集する」、`playedToggle` は button「プレイ済み」。
  - `detail.spec.ts`: 「目次は単独ページだけに表示する」を、1440幅2ペインでは目次と次回の開催（データがある時）が見え、1360幅・スマホでは目次ボタンから開く、に書き換える。配布タイルは出典名を確認する。
  - `routing.spec.ts`: 1360幅2ペインの `toc toHaveCount(0)` は維持（右列なし・ダイアログ閉）。単独ページの `toc toBeVisible` は面の中の目次で満たされることを確認する。右ペインの「閉じる」「シナリオ一覧に戻る」を押すテストは、左のミニ一覧の「一覧に戻る」で閉じる形に書き換え、開いた時に h1 へフォーカスが移ることを確かめる。
  - `scenario-detail-actions.spec.ts`: 「セッションを作成」→「このシナリオで募集する」。プレイ済みトグルの押下と `aria-pressed` の確認を追加し、`afterAll` で元に戻す（per-user の状態で確認する。testing-patterns.md §3）。axe のテストは新しい構造で通ること。

### Review Checkpoint: Batch 10

- [ ] `pnpm check` / `pnpm vitest` / `pnpm build` 通過
- [ ] `pnpm test:e2e` の scenarios 関連が通過
- [ ] `/review-diff`（最終・必須）
- [ ] コミット作成

---

## ファイル一覧

### 新規ファイル

| ファイル | 用途 |
|---------|------|
| `src/app/(main)/scenarios/[id]/relatedSessions.ts` | 関連セッションの並びと次回の開催の選択 |
| `src/app/(main)/scenarios/[id]/distribution.ts` | 配布の出典判定 |
| `src/app/(main)/scenarios/[id]/__tests__/relatedSessions.test.ts` / `distribution.test.ts` | 上記の単体テスト |
| `src/app/(main)/scenarios/[id]/_components/ScenarioDetailView.tsx` | 2つのルート共通のサーバー側の組み立て |
| `src/app/(main)/scenarios/[id]/_components/ScenarioDetailPanel/usePreferenceToggle.ts` | お気に入り・プレイ済みの楽観的トグル |
| `.../ScenarioDetailPanel/ScenarioDetailHero.tsx`・`ScenarioDetailActions.tsx`・`ScenarioStats.tsx`・`ScenarioBasicInfo.tsx`・`NextSessionCard.tsx`・`ScenarioDetailAside.tsx`（各 `.stories.tsx`、Actions は `.test.tsx` も） | モックの各ブロック |

### 変更ファイル

| ファイル | 変更内容 |
|---------|---------|
| `src/app/(main)/scenarios/[id]/interface.ts` / `adapter.ts` / `viewModel.ts` / `actions.ts` | セッション・レビュー役割・プレイ済み人数・プレイ済み操作 |
| `src/app/(main)/scenarios/[id]/sections.ts` | 目次の項目と ID |
| `src/app/(main)/scenarios/[id]/page.tsx` / `@detail/(.)[id]/page.tsx` | `ScenarioDetailView` を呼ぶだけにする |
| `src/app/(main)/scenarios/[id]/styles.ts` / `src/app/(main)/scenarios/styles.ts` | 外側の目次列と `narrowOnlyToc` を削除 |
| `.../ScenarioDetailPanel/ScenarioDetailPanel.tsx` / `styles.ts` / `fixtures.ts` / stories / test | パネルの組み立て |
| `.../_components/ReviewSection.tsx` / `SessionSection.tsx` / `VideoSection.tsx` / `ScenarioDetailToc.tsx` / `styles.ts` と各 stories | 見た目と見出し |
| `src/components/blocks/SectionToc/*` | `rows` バリアント |
| `src/lib/sessionSchedule.ts` とテスト | 長い日付の書式 |
| `e2e/pages/scenario-detail-page.ts`, `e2e/scenarios/detail.spec.ts`, `e2e/scenarios/routing.spec.ts`, `e2e/auth/scenario-detail-actions.spec.ts` | 見出し・ラベル・目次の表示条件 |
| `src/app/(main)/scenarios/_components/ScenarioTwoPane.stories.tsx`, `[id]/ScenarioDetailPage.stories.tsx` | 新しい props と状態 |

### 削除ファイル

| ファイル | 理由 |
|---------|------|
| `.../ScenarioDetailPanel/ScenarioDetailHead.tsx` / `.stories.tsx` / `.test.tsx` | Hero・Stats・BasicInfo に置き換え |

## 検証方法

### 自動テスト

```bash
pnpm vitest src/app/\(main\)/scenarios/\[id\] src/lib/__tests__ src/components/blocks/SectionToc
pnpm build
pnpm exec playwright test e2e/scenarios e2e/auth/scenario-detail-actions.spec.ts
```

### 手動テスト

- [ ] 1440幅の2ペインで、モックと同じ並び（ヒーロー → 操作 → 数値 → 概要 → 基本情報 → タグ → レビュー → 関連セッション → プレイ動画）になり、右列の目次がスクロールに追従して現在地を示す
- [ ] 1360幅の2ペイン・900幅・スマホで右列が消え、目次ボタンから開ける
- [ ] 単独ページ（直URL・リロード）でも同じ見た目で、戻るで検索条件付きの一覧に戻る
- [ ] 基本情報の配布に出典名（BOOTH / TALTO / 外部サイト）が出て、配布 URL が無い時はタイルが出ない
- [ ] お気に入り・プレイ済みが即座に切り替わり、失敗時に戻ってメッセージが出る。未ログインではログイン案内
- [ ] 次回の開催が今後の最も近いセッションを示し、無ければカードが出ない
- [ ] レビューの役割（GM / PL / なし）が正しい
- [ ] Storybook の各状態（既定・画像なし・レビューなし・セッションなし・長文・未ログイン）を PC とスマホで確認
- [ ] 公開でない関連セッションが、GM・参加者の時だけ表示され、未ログインや他の利用者には出ない
- [ ] 2ペインで詳細を開くと h1 にフォーカスが移り、左のミニ一覧の「一覧に戻る」で閉じられる

## リスクと未決事項

| 項目 | 内容 | 対応 |
|------|------|------|
| 配布の価格 | 本番の `incrementalCache: 'dummy'` では1日キャッシュが効かないため、今回は出典名だけ | 価格の取得は別作業（R2 incremental cache か DB 保存かを決めてから） |
| 公開範囲 | 公開でない関連セッションは GM・参加者にだけ出す。フォロー関係のテーブルが無いので、フォロワーへの公開は扱えない | フォロー機能を作る時に条件へ足す |
| 閉じる操作 | 右ペインの閉じる・戻るを削除する。単独ページ（直 URL）には一覧へ戻る導線が残らない（サイドメニューとブラウザの戻るだけ） | 必要になったら単独ページだけに戻る導線を足す |
| しきい値 | 920px は1360幅（約888px）と1440幅（約968px）の間で余裕が小さい | Step 0-1 で実測 |
| プレイ済み人数 | `user_scenario_preferences` に RLS が付くと自分の分しか数えられない | RLS を付ける時に SECURITY INVOKER ではない集計関数を検討 |
| E2E の locator | 本文に「n人」が複数出る | page object を数値カード基準に変更（Step 10-3） |
