# 募集・セッション画面の分離と2ペイン化

## Context

現状の `/sessions` は「募集中・参加予定・履歴」のタブで異なる目的を切り替える。これを、公開募集を探す「募集」と、自分の参加・主催を管理する「セッション」に分ける。シナリオ一覧の改修と同じ紙面・淡い緑・余白・影を使い、PCではカード一覧と詳細の2ペイン、スマホでは一覧から詳細へ遷移する。

- 版: **r3 / 完成・Terra最終レビュー済み**（2026-10-28）。実装・コミットは未着手。
- 基準: `feature/ui-redesign-scenarios` の現在の作業ツリー。既存の未コミット変更を含むため、HEADだけを基準に既存実装を戻さない。
- レビュー記録: [Terraレビューと採否](./session-discovery-workspace-redesign-terra-review.md)。
- この計画の成果物は画面改修。日程調整・募集作成・応募管理の仕様刷新、DB権限の拡大、新しい通知は対象外。

### 会話から確定した要件

| ID | 要件・最新の指示 | 実装箇所 | 検証 |
|---|---|---|---|
| U1 | 名称は「募集」「セッション」。他のナビと名詞で統一し、用途を分離 | Batch 1, 8–11 | URL互換・ナビ・認証E2E |
| U2 | シナリオ一覧に合わせる。PC 1920×1080、スマホ390×844 | Batch 3–9 | Storybook画像・境界幅 |
| U3 | 一覧＋詳細の2ペイン。カードグリッド、画像は不要 | Batch 3, 6–9 | 2列/1列、選択・戻る |
| U4 | 詳細は1つの大きなフレームに連続配置。見出し左端のボーダーは四角 | Batch 4–5 | 長文・編集状態の画像 |
| U5 | 「セクション案内は元の方がいい」→淡い面の横並びアンカー案内を採用 | Batch 4 | アンカー・現在地・キーボード |
| U6 | 「フェーズ表示が既存とかけ離れてる。今の見た目気に入ってる」→既存コンポーネントを流用 | Batch 4 | 4フェーズ・操作回帰 |
| U7 | 日程は「日付 時間」を複数行で下揃え。「1日目」等は不要。時刻片側なしは `20:00〜` / `〜18:00`。今回は表示UIまで、保存・編集は別計画（確認済み） | Batch 1–3 | 表示4ケース・複数日・日跨ぎ |

選ばなかった案: 「セッション／マイセッション」、動詞型ナビ、画像入りカード、詳細のセクション別カード、番号式・折りたたみ式への案内変更、フェーズの独自再デザイン。

### 現状の根拠

| ファイル・シンボル | 確認した内容・計画への意味 |
|---|---|
| `src/app/(main)/sessions/page.tsx:SessionsPage` | 3タブのデータを取得。選択画面だけの取得へ分離する。失敗を空一覧に置き換えない |
| `sessions/searchParams.ts:searchParamsParsers` | `tab=public/upcoming/history` と用途別条件が同居。旧URLの移行が必要 |
| `sessions/adapter.ts:getUpcomingSessions` | 非WITHDRAWN参加者のみを対象とし、主催のみのユーザーを拾わない。`date_asc` が作成日順。時間ブロックも取得していない |
| `sessions/adapter.ts:searchPublicSessions` | 公開用の列を明示し、`schedule_date`・件数・ページングを使用。初期フェーズはRECRUITINGとPREPARATION |
| `sessions/[id]/page.tsx:SessionDetailPage` | manager/participant/guest、PENDING/CONFIRMED、日程回答済みを判定。これらは保持する |
| `sessions/[id]/adapter.ts:getSessionDetail` | 匿名には確定ブロックを取得せず、既存の `schedule_date` で補う。取得全体にはGMメモや参加者の広い列も含む |
| `sessions/[id]/_components/SessionDetailContent.tsx` | PhaseStepper・Actions・基本情報・参加者・GMメモ・ツール・履歴を合成済み |
| `.../SessionPhaseStepper.tsx` と `sessions/[id]/styles.ts` | 現行の丸アイコン、接続線、色、ラベル、「現在」、actionsスロットが流用対象 |
| `.../BasicInfoSection/BasicInfoSection.tsx` | 楽観的編集、シナリオ変更制限、複数確定ブロック、単一日時フォールバックがある |
| `scenarios/layout.tsx`、`scenarios/_components/ScenarioListSession.ts` | 並列・Intercepting Routes、一覧スナップショットとスクロール保持の実在する手本 |
| `scenarios/[id]/viewModel.ts`・`returnTo.ts` | 詳細ローダー共通化、復帰URL検証の手本。シナリオ固有型を流用しない |
| `src/components/blocks/{SectionToc,SideMenu,BottomNav}` | 既存の案内・ナビ。モバイルの中央FAB/SpeedDial等を不用意に消さない |
| `src/db/types.ts`、migration `0013` / `0020` / `0022` | 確定ブロックstart/endはNOT NULL。SELECTは作成者またはCONFIRMED参加者。RPCは最初の開始をschedule_dateに保存 |

上記の `sessions/...` / `scenarios/...` は `src/app/(main)/` 相対。新規ファイル名は下記で「新規」と明記する。

## 決定事項

| 項目 | 方針 | 理由・出典 |
|---|---|---|
| 既存UIの再利用 | `SessionPhaseStepper` と `SessionActions` は見た目・操作仕様を維持して配置だけ調整。基本情報・参加者・ツール・メモ・履歴も既存処理を利用 | 明示指示U6。フォームや認可の作り直しを避ける |
| 公開募集 | 新規 `/recruitments`。認証なしで閲覧可能。検索・フィルターは既存PublicTab/SearchPanelを再構成 | U1。公開検索の対象フェーズは現行既定を維持 |
| 個人画面 | `/sessions` は自分の参加・主催、`/sessions/history` は履歴。参加予定と日程調整・募集中を同一画面内の見出しで分ける | U1。履歴・カレンダーの既存機能への入口を残す |
| 詳細URL | 募集は `/recruitments/[id]`、個人は既存 `/sessions/[id]`。両方が共通サーバーローダーと詳細UIを呼ぶ | 同一ルート配下で既存のシナリオと同じ割り込み遷移を構成する。既存共有URLも維持 |
| 詳細の公開範囲 | URLの種類で権限を上げない。閲覧者ごとのRLS・既存操作条件を維持 | 公開モックを理由にGMメモ・キャラシ等を新規公開しない |
| PC配置 | シナリオと同じ有効コンテナ幅の条件（現行1072px）で一覧と詳細を1:1、間隔24px、各ペインをスクロール | ウィンドウ幅だけで判定せずサイドメニューの占有幅を考慮 |
| モバイル配置 | 390×844で1列一覧→詳細。開く前の一覧を維持し、戻ると条件・読込ページ・スクロール・フォーカスを復元 | U2/U3。直接アクセスには安全な一覧への戻る導線 |
| 詳細の面 | 単一の紙面内に基本情報・日程・参加者・ツール・管理者メモ・履歴を連続配置。表示できるセクションのみ案内する | U4/U5。内部カードの重複する影・角丸をembedded表示で外す |
| 日程UI | 日付列と時刻列を共通コンポーネント化、`align-items: end`。日付の縦リスト。絶対時刻はAsia/Tokyoへ変換。offsetなしsummaryは下記の互換規則で別処理 | U7。欠けた時刻・日付を捏造しない |
| 状態 | URL共有すべき条件はnuqs、追加取得結果と復帰位置は画面セッションのメモリ。DB更新は既存の楽観的更新を保持 | 既存規約・既存シナリオ実装 |
| スタイリング | 現在のsemanticTokens、sectionSurface、シナリオ側のレイアウトを参照。`styles.ts` 分離、Phosphor `/ssr` | 既存の配色・部品を優先し、新規依存と画面専用色を増やさない |

### 設計上の仮定と範囲の境界

1. **片側時刻未定は今回、表示UIとStoriesまで（ユーザー確認済み）。** 現行DBでは開始のみ・終了のみ・日付のみの確定ブロックを保存できない。今回はDB/RPC/調整フォームを変更せず、既存データを正しく表示し、表示専用モデルで4ケースを検証する。保存・編集は別計画とし、日付専用型・制約・RPC・フォーム・既存データ移行を本計画へ混ぜない。
2. **未認証・PENDING・主催権限のみ等、RLSで詳細ブロックを読めない場合は既存のschedule_dateだけを表示する。** 複数日をすべての訪問者に公開する権限変更は含めない。取得可能な作成者/CONFIRMED参加者には全ブロックを表示。画面を分けてもこの境界は同じ。
3. **ナビの他項目は保持する。** SideMenuは既存のスケジュールを削除せず募集を追加。BottomNavは既存ホーム・セッション・シナリオ・マイページと中央FABを保持し、募集は既存メニューにも導線を加える。スマホの5項目全面入れ替えは未承認案なので行わない。
4. 件数の自動折りたたみ、架空の参加状態、モックの人名・ツール、画像は要件にしない。現在のスコープにない新規操作は足さない。

### URL・データ・状態の契約

| URL / 条件 | 最終挙動 |
|---|---|
| `/recruitments` | 公開募集一覧。systems/phases/dateFrom/dateTo/q/publicSortを保持 |
| `/sessions` | 参加・主催の現行フェーズ一覧。未ログインは既存LoginPromptとログイン後復帰 |
| `/sessions/history` | 履歴一覧。roles/statuses/historySystems/historySortを保持 |
| 旧 `/sessions?tab=public&...` | `/recruitments?...` へ置換遷移。公開条件のみ移送 |
| 旧 `tab=upcoming` / `tab=history` | 個人一覧 / 履歴へ置換。対応条件を移送、tabを取り除く |
| 旧 `/sessions`（tabなし） | 以後は個人画面。アプリ内の「募集を探す」リンクは同時に移行。公開旧意図を推測するCookie等は追加しない |
| 既存 `/sessions/[id]` | 共有リンク・直接表示を維持。個人一覧の認証要求を詳細に一律適用しない |
| `/sessions/new`、`/[id]/applications`、`/[id]/schedule/*` | 既存ページと権限を維持。前の詳細スロットを残さない |
| 不正id・存在なし / 一時的取得失敗 | 前者は404、後者は再試行可能なエラー。失敗を0件や404に偽装しない |

- `returnTo` は同一オリジンの3一覧パスと既知のパラメーターのみ許可。外部URL、`//`、バックスラッシュ、認証ページを拒否。認証の復帰は既存 `normalizeAuthReturnTo` と接続し、一覧復帰用の狭い検証と混同しない。
- 個人一覧は `created_by_id=user` または `keeper_id=user` または非WITHDRAWN参加の和集合。重複を除き、主催と参加ロールは別の関係として表示し、主催しかないユーザーにPLAYERを捏造しない。PENDING/CONFIRMEDも区別する。
- **履歴・カレンダーにも同じ和集合を適用する。** 履歴の役割フィルターは、keeper=主催関係またはKEEPER参加、player=PLAYER参加、spectator=SPECTATOR参加のOR。主催かつPLAYERなら両方に該当し、選択なしはすべて。主催のみを架空の参加者行で補わない。
- 日程あり/なしを**DBで絞って各グループを独立にページング**する。最初の20件だけを分けて「日程未定が0件」としない。各グループの並び順は次表で固定し、履歴もDBの件数とページ境界を維持する。
- schedule_dateは既存の最初の開始の検索・ソート用値として利用する。確定ブロックは取得済みセッションID群で一括取得し、RLSの範囲内で合成。カードごとの追加問い合わせは禁止。並び順を取得後の1ページだけで変更しない。
- 公開APIは既存 `searchPublicSessions` の明示列・公開DTOを起点にする。詳細はサーバーでviewerを判定し、クライアントに渡す列を許可リストで組み立てる。非managerのモデルからGMメモを除外し、参加者userの私有列等を丸ごとシリアライズしない。現行で必要な表示・操作用フィールドは呼び出し元を調べて残す。
- 詳細取得と認可判定は共通ローダーで行い、通常ページと割り込みページで重複しない。キャッシュを使う場合もリクエスト内に限定し、認証状態をまたぐ共有キャッシュに入れない。
- フィルター変更・追加取得・ブラウザ戻るは同一の取得経路に統一。古い条件の応答はAbortControllerまたは要求キーで破棄。結果再置換時は追加分をリセットし、二重追加・連打・失敗時のoffset進行を防ぐ。
- カレンダーは一覧の取得済み20件を使わず、JSTの表示月（前後の埋め草日を含む42日）に必要な予定を独立取得。具体的な候補抽出はStep 2-1に従い、最初の開始が範囲外でも後日のブロックを拾う。範囲内の全結果を取得し、DBの1応答上限もページングして越える。日程未定一覧は個人画面と同じ別ページングを使い、表示月・選択日をnuqsで保持する。
- **操作後更新**: 共通のサーバー再検証ヘルパーで両詳細URL・募集一覧・個人/履歴一覧を無効化し、操作に該当する既存サブページの再検証も残す。クライアントの一覧スナップショットは別物なので、成功後に変更通知でdirtyにし、開いている詳細をrefresh、戻った一覧を同じ条件・読込済み範囲で再取得する。失敗時はdirtyにせず既存の楽観的状態をロールバック。フェーズ変更や満席で一覧から消える場合もスクロールを保ち、該当idを消す。メモなど一覧に影響しない更新も詳細は更新する。

| 条件 | DBでの順序（最後のidは常にASC） |
|---|---|
| 個人・開催日順 `upcomingSort=date_asc`、日程あり | `schedule_date ASC, game_session_id ASC` |
| 同上、日程なし | `created_at ASC, game_session_id ASC`（日付がないグループの代替基準） |
| 個人・登録日順 `upcomingSort=created_desc`、両グループ | `created_at DESC, game_session_id ASC` |
| 履歴 `historySort=date_asc` | `schedule_date ASC NULLS LAST, created_at ASC, game_session_id ASC` |
| 履歴 `historySort=date_desc` | `schedule_date DESC NULLS LAST, created_at DESC, game_session_id ASC` |

グループ自体の順は「参加予定→日程調整・募集中」のまま。ソートは各グループ内に適用し、その説明をSelectのラベル/補助文で伝える。公開のdate_asc/created_desc/seats_descは現行の順序契約を維持する。どのソートもrange適用前にDBで処理し、同値のページ跨ぎを検証する。

### 日程表示の受け入れ例

| 表示専用入力 | 表示 |
|---|---|
| 11/1(日) 開始20:00 終了23:00 | `11/1(日)　20:00〜23:00` |
| 11/3(火) 開始20:00 終了なし | `11/3(火)　20:00〜` |
| 11/7(土) 開始なし 終了18:00 | `11/7(土)　〜18:00` |
| 11/8(日) 時刻両方なし | `11/8(日)` |
| 11/1 23:00〜11/2 01:00 | 終了側にも `11/2(月)` を表示して日跨ぎを明示 |

表示専用モデルは既存生成型の時刻型を元に、日付・開始時刻・終了時刻を独立に扱う最小のUI型とする。DB型をnullableに見せかける型アサーションはしない。確定ブロックは実際のstart/end、legacy schedule_dateは開始のみとして変換。表示日付まで存在しない場合のみ「日程未確定」。不正な入力を `00:00` やブラウザローカル時刻へ変換しない。

### offsetなしsummaryの互換規則

`game_sessions.schedule_date` は `TIMESTAMP`（migration0021:13）、確定ブロックは `timestamptz`。RPC0022は後者を前者へ暗黙変換する。保存時DB timezoneや古い書込元を、生成TSのstring型からは推定できない。

- offset付き入力は絶対時刻としてJSTへ変換する。offsetなしsummaryは**保存された年月日時分をそのまま表示するwall-clock値**としてパースし、機械的な `Z` / `+09:00` の付加や `new Date(naiveString)` はしない。これは現在の日本語画面の時計表示を保存する互換方針であり、確定ブロックと同一瞬間だと保証する規則ではない。
- Step 1-2でローカルDBの `SHOW timezone`、既知の時刻を持つRPCフィクスチャ→REST値→ブロック/summary両表示を検証する。現行環境はDocker daemon未起動のため、計画作成時にこの往復確認は実施していない。
- ローカル確認で差が判明しても、本UI改修で既存summaryを一括補正しない。offset付きブロックは正確に表示し、読取不可時のsummaryは上記互換表示を守る。保存規約・旧データ補正は別のデータ整合性対応として根拠を記録する。将来その修正を含める場合は、移行・公開範囲を改訂して再レビューする。
- フィルター/カレンダー範囲も、summaryのwall-clock列と絶対時刻列に同じ境界文字列を流用しない。summaryは日付文字列境界、確定ブロックはJSTからUTCに変換した半開区間を使う。サーバー/ブラウザのTZ差で時刻を変えないことを今回の受け入れ条件とする。

## 前提条件

- 現在の未コミット変更の所有者・対象範囲を実装開始時に再確認する。無関係差分を整形・移動・コミットしない。共有作業中のファイルを上書きしない。
- `AGENTS.md`、`.claude/rules/plan-mode.md`、テンプレート、`ui-design-system`メモリ、PandaCSSの実効トークンを確認する。Panda MCPが利用できなければその事実を記録して既存生成物・定義を照合する。
- 既存の日時編集・RLS・フォーム・Server Actionsは維持。DB変更なし・新規パッケージなし。本番データを計画検証に使用しない。
- 開発・Storybookの起動状況を確認して既存プロセスを再利用。1920×1080、390×844、2ペイン切替の直前/直後の幅を検証できること。
- 後述の各Batchは順序依存。新規UIは必ず同階層のStories、スタイルはstyles.ts。以下のファイル数は関連テスト・Stories込みの概算上限で、15ファイル/500行を超える場合は実装前にBatchを細分する。

## Batch 1: URL・表示モデルの契約（目安7ファイル）

### Step 1-1. 用途別パラメーターと旧URLの正規化

- 変更: `sessions/searchParams.ts`。新規: `sessions/routeState.ts`、`sessions/__tests__/routeState.test.ts`。既存searchParamsテストも更新。
- 公開/個人/履歴のパーサーを共通定義から用途別に公開。view=list/calendarもnuqsに移す。tab互換は旧URLの入口だけに残す。
- redirect先、returnTo、履歴と個人の戻り先を純粋関数で定義。URLに生の内部APIoffsetを無制限に受け付けない。
- 完了条件: 契約表の全ケース、不正値・混在条件・外部復帰先をユニットテストで固定。

### Step 1-2. 日程表示の変換とフォーマット

- 新規: `src/lib/sessionSchedule.ts`、同 `.test.ts`。変更: `sessions/interface.ts` の表示用導出型。
- 実DB→表示モデル変換、JST日付・時刻、複数日・片側なし・日跨ぎ・未確定を実装する方針。Date型でDB行を再定義しない。
- offset有無で処理を分け、上記互換規則を純粋関数テストで固定。ローカルDB往復の確認は、データ修復ではなく現状の保存規則を記録する検証に限定する。
- 完了条件: 上の受け入れ例と、空・不正・異なる実行環境タイムゾーンで出力が一定。offsetなし値と同じ瞬間を決め打ちせず、既存時計表示を変えない。

### Review Checkpoint: Batch 1

共通チェックポイント（末尾）を実施。保存仕様は今回対象外として固定し、表示用nullable型を生成DB型へ逆流させない。

## Batch 2: 一覧取得の範囲・日程・ページング（目安13ファイル）

### Step 2-1. 参加・主催の和集合とグループ別ページング

- 変更: `sessions/adapter.ts`、`interface.ts`、`__tests__/adapter.test.ts`。
- getUpcomingSessions/getHistorySessions/getCalendarSessionsと既存呼び出しを確認し、同じ関係の問い合わせを共有する。互換デフォルトを保つか新しい明示スコープ関数に分離する。参加IDと主催/keeper関係を集約し、和集合・役割フィルター・件数・安定順・日程有無をrange適用前に成立させる。開催日順/登録日順は上記ソート表に従い、created_descを開催日順で上書きしない。
- 確定ブロックは一括取得。現在のSELECT認可に従い、取得できないブロックはsummaryへフォールバック。未定グループと読取権限なしを混同しない。
- カレンダーはgetCalendarSessionsのインターフェースを整理し、次の3段階で取得する。①同じ主催/参加スコープについて、RLSで読める確定ブロックを `start_at < rangeEnd AND end_at > rangeStart` のUTC半開区間で全件検索。②summaryのwall-clock日付が範囲内のセッション候補も別に検索。③両ID集合を重複除去し、対象フェーズ・本人関係を再確認してセッション表示列と読める全ブロックを一括取得する。最初のschedule_dateだけで候補を絞らない。
- 取得できた確定ブロックを優先して範囲と交差する開催日に展開し、終了ちょうど00:00の日を余分な開催日にしない。同じセッション/日のカレンダー項目は重複除去する。ブロックが取得できない候補のみsummary日にフォールバック。scenario未設定の主催卓をinner joinで落とさず、各問い合わせの失敗を空予定にしない。DBの1応答上限は各経路でrangeページングする。
- 完了条件: 20件超、主催のみの予定/完了/中止、主催兼PLAYERのフィルター、PENDING、WITHDRAWN、同日時、両グループの2ソート、未定の後ページ偏り、先頭日が範囲外で2回目だけ範囲内、月末/跨月/終了00:00、重複、RLS fallback。

### Step 2-2. 公開・履歴APIと失敗状態を揃える

- 変更: `src/app/api/sessions/{search,upcoming,history}/route.ts`、searchのschemaと既存schemaテスト。必要なAPIテストは新規。
- 公開データは明示列のまま。ログインユーザーの読める日程だけバッチで付加し、公開レスポンスをユーザー間キャッシュしない。新しいグループ指定・sort・limit・offsetをZod検証する。
- APIと初回サーバー表示を同じ問い合わせ関数に通し、401/400/500と空0件を区別。既存API URLは壊さない。
- 新規: `src/app/api/sessions/calendar/{route.ts,schema.ts,__tests__/schema.test.ts}`。表示範囲の上限・日付・認証を検証し、月移動の取得にも共通関数を使用する。
- 完了条件: 取得権限・件数・ページ境界が初回/追加で一致し、取得エラーで0件を返さない。

### Review Checkpoint: Batch 2

共通チェックポイント。RLSは変更せず、ローカルの認証別フィクスチャで実際の読み取り範囲も検証する。

## Batch 3: 画像なしグリッドと日程表示（目安10ファイル）

### Step 3-1. 共通の日時行を実装

- 新規: `src/components/blocks/SessionSchedule/{SessionSchedule.tsx,styles.ts,SessionSchedule.stories.tsx,index.ts}`。
- propsは表示モデル、日付と時刻は下揃え。長い日跨ぎ表示はスマホでも欠けずに改行。ordinal・「終了未定」バッジ・省略による架空時刻は付けない。
- 完了条件: 4ケース、複数日、跨日、未確定のStoriesを390pxで確認。

### Step 3-2. SessionCard / SessionListを流用して再配置

- 変更: 既存 `sessions/_components/SessionCard/{SessionCard.tsx,styles.ts,SessionCard.stories.tsx}`、`SessionList/{SessionList.tsx,styles.ts,SessionList.stories.tsx}`。
- 画像やプレースホルダーを追加しない。システム・タイトル・フェーズの既存Badge・日時・募集人数/自分の関係を優先。公開/個人の実データとロールを使用し、カード内に複数の主リンクを入れない。
- PC一覧ペインで2列、スマホ1列。選択中はaria-currentと既存primary強調、hover/focusを別に見せる。詳細を先頭カードから勝手に開かない。
- 完了条件: 公開/参加/主催のみ/終了/長文/日程なし・複数日のStories。1列や全幅表示も崩れない。

### Review Checkpoint: Batch 3

共通チェックポイント。カードから参加者の私有情報やGMメモを参照しない。

## Batch 4: 詳細ローダーと単一フレーム（目安13ファイル）

### Step 4-1. 通常・割り込みページ共通の閲覧者別モデル

- 新規: `sessions/[id]/viewModel.ts` と `__tests__/viewModel.test.ts`。変更: `[id]/page.tsx` と必要なadapterのエラー分類。
- 既存のmanager/participant/guest・参加状態・回答済み判定をここに集約。not-foundと取得失敗を分ける。権限はフロント表示だけに依存せず、既存Server Actionsの再検証を維持。
- クライアントへ渡すモデルは明示列。下位コンポーネントが実際に使うPick型へpropsを狭め、managerのみメモを付加する。raw SessionDetailをそのまま新規公開ページへ渡さない。
- 完了条件: anon/guest/PENDING/CONFIRMED/keeper/creator別の同一判定、非managerモデルに私有メモがないこと、id差し替え・不在・DB失敗。

### Step 4-2. 既存詳細を連続構成にする

- 変更: `SessionDetailContent.tsx` とStories、`sessions/[id]/styles.ts`、`BasicInfoSection`本体・Stories、`SectionToc`本体・Stories・テスト。
- PhaseStepperとActionsは同じコンポーネント・props・actionsスロットを使用。アイコン・円・線・色・文言を変更せず、外側余白の調整だけ行う。
- 1フレーム内にタイトル・元の淡い面のアンカー案内・フェーズ・基本情報/日程・各セクションを配置。見出しは左の四角い緑ボーダー、丸い背景ラベルにしない。権限やデータで存在しないセクションを案内しない。
- BasicInfoSectionに後方互換のembedded表示を追加し、フォーム・楽観的更新・シナリオ変更条件を残す。日程部分は共通SessionScheduleを利用。見出し階層を調整し、ページ全体でh1とmainの重複を避ける。
- SectionTocの現行IntersectionObserverはviewport基準、クリックはscrollIntoViewである。後方互換の任意スクロールコンテナrefを追加し、ペイン指定時だけそのrootで観測・スクロールする。セクションidはsession-idを含む固有値とし、既存シナリオ単独詳細は未指定のまま従来動作を維持。reduced-motionも尊重する。
- 完了条件: 4フェーズ＋既存の編集・応募・日程回答/確定・完了/キャンセル等のActions条件が維持される。セクション案内が各ペイン自身をスクロールする。

### Review Checkpoint: Batch 4

共通チェックポイント。Step 4-1が500行を超える場合はローダー/props境界を独立Batchに分割する。

## Batch 5: 詳細の残りの既存セクションを埋め込む（目安13ファイル）

### Step 5-1. 参加者・ツール・GMメモの面を統一

- 変更: `ParticipantsSection`本体・Stories、`ToolsSection`本体・styles、`GMNotesSection`本体・Stories、共通`[id]/styles.ts`と`_components/styles.ts`。新規: `ToolsSection/ToolsSection.stories.tsx`（既存LinkItem/LinkFormDialogのStoriesとは別に用意）。
- embedded表示のみ重複するカード影・余白を除き、編集フォーム・リンクのCRUD・キャラシ更新を再実装しない。通常表示の既定値は維持。
- 公開/ゲスト・PENDING・CONFIRMED・主催の既存表示制限をprops型とレンダー両方で維持。GMメモは非managerのDOM/RSCペイロードに含めない。
- 完了条件: 編集開始/保存中/失敗/キャンセル、長い参加者名・URL、人数上限なし、ツールなしをStoriesで確認。

### Step 5-2. 履歴・TOC・レスポンシブの整合

- 変更: `TimelineSection.tsx` とStories、必要に応じて既存styles。
- 履歴も同じフレームへ移し、PCの旧sidebarをなくす。既存timelineデータ生成は再利用。TOCは表示セクションと一致し、同一ペイン内で現在地を更新する。
- 完了条件: GMメモなし・履歴0件、モバイルで案内が横に伸び過ぎない、フォーカスリングがスクロール領域に切られない。

### Review Checkpoint: Batch 5

共通チェックポイント。フェーズ部品の外観差分が出たら新デザインで上書きせず差分の原因を直す。

## Batch 6: 一覧状態とカレンダー（目安14ファイル）

### Step 6-1. 一覧の取得状態・復帰スナップショット

- 新規: `sessions/_components/SessionListSession.ts`、`useSessionResults.ts` と関連テスト。変更: PublicTab/UpcomingTab/HistoryTab本体、各styles。
- 新規: `PublicTab/PublicTab.stories.tsx`、`UpcomingTab/UpcomingTab.stories.tsx`、`HistoryTab/HistoryTab.stories.tsx`。各一覧の初期/空/失敗/取得中/もっと見るをアカウントなしで再現できるモックをargsで渡す。既存のSessionListPageMockだけで代替しない。
- 既存の検索UI・FilterBottomSheet・EmptyState・LoginPrompt・CalendarViewを利用。表示名としてのTabは廃止し、モジュールの一括改名は必須にしない。
- 公開/個人/履歴＋正規化条件をキーに、取得済みページ、offset、開いたid、一覧要素、scrollTop、フォーカス元を保持。アカウント変更/ログアウト時は個人データを破棄する。localStorageには保存しない。
- 初回propsとクライアント追加取得を二重発火させない。検索条件変更・戻る・失敗・再試行を同一の取得状態で扱う。グループ別もっと見るは独立し、履歴条件を個人画面へ漏らさない。
- カレンダーはviewクエリで保持。カレンダー表示時に「カレンダー＋カード＋詳細」の3ペインにしない。選択で詳細を開く場合は一覧側を1つのカレンダー面として扱い、戻ると同じ月・表示へ復帰する。
- 変更: `CalendarView/{CalendarView.tsx,CalendarView.stories.tsx}`。一覧のsessions propを受ける方式から、取得済み表示範囲と制御された年月・選択日・イベントを受ける方式へ移す。月変更の古い応答を破棄し、取得中/失敗/再試行と0件を区別する。

### Step 6-2. 操作後のスナップショット更新

- 共通の変更通知contextを一覧セッションに追加し、同じ閲覧者に属する公開/個人/履歴/カレンダーのキャッシュをdirtyにする。
- 操作後の再取得では各追加ページを同じ正規化条件で再取得し、スクロール/フォーカスを復元。削除・条件外になったカードのフォーカス先も定義する。
- 完了条件: 20件以降のカレンダー予定、主催のみ、月移動と戻る、申請/取消/日程変更後の同じ一覧への復帰。

### Review Checkpoint: Batch 6

共通チェックポイント。上限を超える場合、3一覧の状態移行とカレンダーを分割する。

## Batch 7: 共通2ペイン枠と操作後再検証（目安12ファイル）

### Step 7-1. シナリオ方式の枠を用途限定で再利用

- 新規: `SessionWorkspace/{SessionWorkspace.tsx,styles.ts,SessionWorkspace.stories.tsx}` と詳細存在通知の非UIコンテキスト。
- シナリオのparallel-slot存在判定・モバイルの一覧非表示・独立スクロール・有効幅の条件を参照。ドメイン型を汎用化する大改修はしない。
- 未選択時は全幅一覧。詳細を開くとPCは2ペイン、スマホは詳細のみ。閉じるは一覧URLに戻し、直接詳細アクセスは単独詳細として描画できるようにする。
- 完了条件: PC/スマホを切替えても一覧状態を維持、検索条件の異なる結果に旧選択を残さない、キーボードとスクリーンリーダーで非表示一覧に入れない。

### Step 7-2. 両URLの再検証を既存Actionsへ接続

- 新規: `sessions/revalidateSession.ts` と関連テスト。変更: `[id]/actions.ts`、`[id]/applications/actions.ts`、`[id]/schedule/{availability,confirm}/actions.ts`、`new/actions.ts`。
- 既存の成功後revalidatePathを共通ヘルパーに集約し、両詳細URLと該当一覧・既存サブページを更新する。失敗時には呼ばない。
- 詳細UIの既存成功コールバックに変更通知とrefreshを接続する。再検証が現在のServer Action応答ですでに最新RSCを返す場合は重複refreshを避ける。ルーター/一覧の変更通知はUI境界で共通化し、Actionsのpropsやフォームをすべて複製しない。
- 完了条件: 募集側で申請→PENDING表示、取消→guest表示、主催編集→両URL最新、日程確定→一覧/カレンダー更新が手動リロードなしで成立する。

### Review Checkpoint: Batch 7

共通チェックポイント。13ファイル超が見込まれる場合は共通枠とActionsの再検証を別Batchにする。

## Batch 8: 募集ルートを接続（目安12ファイル）

### Step 8-1. 公開一覧・直接詳細

- 新規: `src/app/(main)/recruitments/{page.tsx,layout.tsx,loading.tsx,error.tsx}`、`[id]/page.tsx`。
- 公開一覧で必要なデータだけ取得し、PublicTabの再構成UIへ渡す。詳細はBatch 4のローダーと既存詳細コンポーネントを呼ぶ。共通枠はBatch 7を利用。
- loading/errorのUIを専用コンポーネント化する場合は同階層にStoriesを追加し、Batch上限内に分割する。

### Step 8-2. 募集からの割り込み詳細

- 新規: `recruitments/@detail/{default.tsx,page.tsx,[...catchAll]/page.tsx,(.)[id]/page.tsx}`。必要な詳細存在通知のUIにはStoriesを用意する。
- 一覧カードのリンクは `/recruitments/[id]?returnTo=...`。同一rootの既存シナリオ方式で割り込み、slotのdefault/一覧リセット/catch-allで前の詳細が他ページに残ることを防ぐ。
- 完了条件: 直アクセス、リロード、カードA→B、戻る/進む、検索後の詳細、ログイン後の同じ募集詳細への復帰。公開一覧からの詳細で私有情報が増えない。

### Review Checkpoint: Batch 8

共通チェックポイント。割り込み成立は実ブラウザで確認し、ルートの存在だけで完了としない。

## Batch 9: セッション・履歴・旧URLを接続（目安12ファイル）

### Step 9-1. 個人一覧・履歴と認証

- 変更: `sessions/page.tsx`。新規: `sessions/layout.tsx`、`sessions/history/page.tsx`、必要なloading/error境界。
- 旧tabがある場合はBatch 1の移行先へ先に正規化。以後は必要スコープだけ取得。未認証には既存LoginPromptを使用し、履歴を含め正しいURLへ復帰する。
- 個人/履歴からは既存 `/sessions/[id]` へリンク。直接詳細は既存の公開閲覧の可否を保持。

### Step 9-2. 個人ルートの割り込み・特殊サブルート

- 新規: `sessions/@detail/{default.tsx,page.tsx,[...catchAll]/page.tsx,(.)[id]/page.tsx}`、必要に応じた履歴一覧のslotリセット。
- `/sessions/history` から `/sessions/[id]` への割り込み成立をブラウザで検証する。履歴も同じsessions layoutを共有し、捕捉できない場合は履歴を別レイアウトに移す前に既存の同階層割り込み規則を確認する。
- new/applications/availability/confirmは単独ページ。動的 `[id]` に `new` / `history` を取り込まない。閉じる・戻るは元の一覧へ復帰。
- 完了条件: 個人/履歴→詳細→操作サブページ→戻る、URL直入力・再読込・未ログイン、対象ユーザー切替でデータ残留なし。

### Review Checkpoint: Batch 9

共通チェックポイント。旧URLは置換遷移で履歴を増やさず、無限リダイレクトを起こさない。

## Batch 10: ナビとアプリ内リンクの移行（目安12ファイル）

### Step 10-1. グローバル導線を用途に合わせる

- 変更: SideMenu/BottomNavの本体・テスト・Stories。募集=Phosphor Megaphone、セッション=既存Calendar。既存スケジュールは残す。
- モバイルは既存中央FAB/SpeedDial等のメニューに募集入口を追加し、常時項目やマイページを独断で廃止しない。実在する `src/components/blocks/SpeedDialFAB/SpeedDialPanel.tsx` の認証/非認証両分岐に募集導線を加え、SpeedDialFABの既存Stories/テストで到達を確認する。
- 現在地判定は募集の詳細・セッションの履歴/詳細も含む。新規作成等の既存アクションは役割ごとの元の遷移先を保持する。

### Step 10-2. ホーム・作成後・関連詳細からのリンク

- 変更: `home/_components/UpcomingSessions.tsx` とStories。リポジトリ全体の `/sessions?tab=`、`/sessions` 向け公開募集リンクの呼び出し元を列挙し、用途で移行する。
- 募集作成・参加・レビュー・シナリオ詳細等、既存の詳細共有URLは維持し、戻り先のみ必要に応じて正規化。古いtabのUIを外しても互換パーサーは残す。
- 完了条件: ホームから募集/個人への入口、スマホから両画面への到達、ログイン前後・共有リンク、既存ナビの回帰。

### Review Checkpoint: Batch 10

共通チェックポイント。追加呼び出し元で15ファイルを超える場合、グローバルナビと機能内リンク移行を別Batchにする。

## Batch 11: 統合検証と仕上げ（目安8ファイル）

### Step 11-1. 操作・復帰・権限の回帰検証

- 変更: `e2e/sessions/{tabs,public}.spec.ts`、`e2e/auth/{sessions,session-subpages,navigation}.spec.ts`。新規: `.storybook/tests/session-panels.spec.ts`。既存ライフサイクルの関連ケースも実行。
- tabs.specは旧URL互換と新画面遷移へ更新。PC/スマホの追加読込→詳細→戻る・条件変更・失敗再試行、全権限の操作・未ログインを確認。
- 単なるクラス名のスナップショットに依存せず、実際に表示・操作・復帰と権限境界を検証する。

### Step 11-2. 画面とビルドの最終確認

- 1920×1080、390×844、境界幅、長文/多日程/空/エラーで画像と実操作を確認。シナリオ一覧との色・間隔・影を比較し、フェーズは現行Storiesとの比較を基準にする。
- tsc、対象Biome、関連Vitest、Storybookブラウザ検証、NextビルドとCloudflareビルドを実行。既存差分由来の失敗は本変更と切り分け、未確認を成功扱いしない。
- 完了条件: U1–U7とURL契約を満たす。片側時刻未定の保存は今回の完了条件に含めないと明記した状態で引き渡す。

### Review Checkpoint: Batch 11

最終レビューは規模によらず必須。対象の差分・権限・互換URL・状態保持を横断して確認し、指摘修正後に完了を判断する。

## ファイル一覧

### 新規ファイル（予定）

| ファイル・一式 | 用途・Batch |
|---|---|
| `sessions/routeState.ts`、`__tests__/routeState.test.ts` | URL移行・復帰検証 / 1 |
| `src/lib/sessionSchedule.ts`、同 `.test.ts` | 表示モデル変換・JST形式 / 1 |
| `src/components/blocks/SessionSchedule/`（本体・styles・Stories・index） | 日時行 / 3 |
| `sessions/[id]/viewModel.ts`、`__tests__/viewModel.test.ts` | 閲覧者別ローダー・安全なモデル / 4 |
| `sessions/_components/SessionListSession.ts`、`useSessionResults.ts`・関連テスト | 一覧復帰・取得状態 / 6 |
| `sessions/_components/SessionWorkspace/`（本体・styles・Stories）、存在通知context | 共通2ペイン / 7 |
| `sessions/revalidateSession.ts`、関連テスト | 両URLの再検証 / 7 |
| `src/app/api/sessions/calendar/`（route・schema・テスト） | カレンダー範囲取得 / 2 |
| `sessions/[id]/_components/ToolsSection/ToolsSection.stories.tsx` | embedded/通常・操作状態 / 5 |
| `sessions/_components/{PublicTab,UpcomingTab,HistoryTab}/`各Stories | 各一覧の独立した状態検証 / 6 |
| `recruitments/`（page・layout・loading・error・[id]/page・@detail一式） | 公開ルート / 8 |
| `sessions/layout.tsx`、`history/page.tsx`、`@detail/`一式・必要な境界 | 個人・履歴ルート / 9 |
| `.storybook/tests/session-panels.spec.ts`、不足するAPIテスト | 統合検証 / 2,11 |

### 変更ファイル

| ファイル・一式 | 変更内容・Batch |
|---|---|
| `sessions/{page,adapter,interface,searchParams}.ts(x)`、既存テスト | 取得/URL/表示型 / 1,2,9 |
| `src/app/api/sessions/{search,upcoming,history}/` | 検証・初回/追加取得契約 / 2 |
| `sessions/_components/{SessionCard,SessionList}/` | 画像なしカードグリッド・日時 / 3 |
| `sessions/[id]/{page,adapter,styles}.ts(x)`、`_components/SessionDetailContent`とStories | 共通ローダー・連続フレーム / 4 |
| `.../BasicInfoSection`、`ParticipantsSection`、`ToolsSection`、`GMNotesSection`、`TimelineSection`と各Stories/styles | 既存ロジックを保持したembedded表示 / 4,5 |
| `src/components/blocks/SectionToc/`本体・Stories・テスト | 任意スクロールrootへの後方互換対応 / 4 |
| `sessions/_components/{PublicTab,UpcomingTab,HistoryTab}/` | 画面ごとの取得・状態・グループ表示 / 6 |
| `sessions/_components/CalendarView/` | 月範囲の取得・制御状態 / 6 |
| `sessions/[id]/actions.ts`、applications・schedule/*・newのactions | 既存操作後の再検証 / 7 |
| `src/components/blocks/{SideMenu,BottomNav}/`、`SpeedDialFAB/SpeedDialPanel.tsx`と既存Stories/テスト | 募集入口・現在地 / 10 |
| `home/_components/UpcomingSessions.tsx`とStories、検索で確認した関連リンク元 | 用途別URL / 10 |
| `e2e/sessions/`、`e2e/auth/`の関連spec | 互換・遷移・操作・権限 / 11 |

特記: `SessionPhaseStepper` / `SessionActions` は呼び出して流用する。部品そのものの再デザインや別実装は予定しない。`SectionToc`・フォーム・日程調整・キャラシ編集・Timeline生成も既存機能を使う。新しいsemantic tokenが必要になった場合だけ、既存を検索してから定義変更と `pnpm prepare` を行う。

## 検証方法

### 計画段階で確認済み

- 現在のタブ・URL・取得API・詳細の構成、主催のみユーザーの取得欠落、実際のフェーズ部品、確定日程のNOT NULLとRLS、シナリオ2ペインの実在をソースで確認した。
- 本計画作成でアプリ実装・DB操作・テスト実行・コミットは行っていない。以下は実装時の検証であり、実施済みではない。

### 各Batch共通チェックポイント

1. 対象ファイルに `pnpm exec biome check <対象パス...>` と関連 `pnpm vitest <test-path...>` を実行。`pnpm check` は全体を書き換えるため、共有の未コミット差分が残る状態で不用意に実行しない。隔離できる場合に規約の全体チェックも行う。
2. UI変更は必須Storiesで確認。バグ・権限・境界・非同期回帰のテストを追加し、見た目だけの変更に実装の写しのテストを増やさない。
3. 5ファイル超または100行超はコミット前にreview-diff、指摘を修正して必要な再検証。最終Batch後は必ず全体レビュー。
4. 将来の実装実行時はリポジトリ規約に従ってBatch単位でレビュー後コミット。本依頼は計画のみなのでコミットしない。既存他作業の差分を混ぜず、未コミット全体レビューの対象が混在するときはその制限を明記する。

### 自動検証（実装後）

```powershell
pnpm exec tsc --noEmit
pnpm vitest src/lib/sessionSchedule.test.ts 'src/app/(main)/sessions/__tests__'
pnpm vitest 'src/app/(main)/sessions/[id]/__tests__'
pnpm test:storybook
pnpm test:e2e
pnpm build
pnpm build:cloudflare
```

まず関連specに絞り、最終に必要な統合検証へ広げる。E2Eは既存認証フィクスチャとローカルDB/テスト環境を使い、本番は使わない。権限別で日程ブロックの件数・非公開列がレスポンス/RSCにも残らないことを確認する。

### 手動・画像検証（実装後）

- PC: 選択なし/選択あり、2列グリッド、左右独立スクロール、アンカーが詳細だけを移動、現行と同じフェーズ、四角い見出し線。
- スマホ: 一覧→詳細→戻る、追加読込とソート・フィルターの復帰、ブラウザ戻る/進む、ログイン復帰、FABと下部ナビとの重なり。
- データ: 複数日、時刻4ケース（片側なし等はStories）、跨日、長文、20件超、主催のみ、未定のみ、取得失敗、空結果、再試行。
- 操作: 応募/取消・参加者管理・キャラシ・基本情報/シナリオ編集・GMメモ・リンクCRUD・日程回答/確定・フェーズ変更を既存権限のまま利用できる。
- 互換: 旧tab、既存詳細共有URL、new/applications/scheduleの直接URL、募集/個人/履歴間の戻り先、アカウント変更時の破棄。

視覚参考（補助、仕様は本書で完結）: 作成済み `refined-sessions-desktop-1920x1080.png` / `refined-sessions-mobile-390x844.png` / `refined-start-missing-desktop-1920x1080.png` は会話の可視化ディレクトリにある。HTMLモックのCSS・アイコン・架空データをアプリへ移植せず、実際のシナリオ画面と既存部品を優先する。
