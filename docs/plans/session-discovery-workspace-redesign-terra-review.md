# 募集・セッション画面計画: Terraレビュー記録

- 対象: [実装計画](./session-discovery-workspace-redesign.md)
- 日付: 2026-10-28
- 委譲モデル / 推論強度: **gpt-6.1-terra / high**
- エージェント: `terra_plan_review`（履歴継承なし）。読み取り専用、再委譲・実装・コミット禁止で依頼。
- レビュー回数: **3回完了（r1 → r2 → r3）**。
- 保存先: `/docs/reviews/` はリポジトリの.gitignore対象のため、計画と一緒に保持できる `docs/plans/` に移動。ignore規則とGit indexは変更していない。
- 親の役割: 指摘の実コードを再確認し、採否と修正内容に責任を持つ。

## Round 1 — r1

### 確認範囲と限界

Terraは作業ツリーの一覧/詳細の取得、画面部品、操作後の再検証、日時migrationを確認。実ブラウザ、実DB timezone、認証別実データは未確認。親もローカルDocker daemonに接続できないことを確認した。計画段階にDB書込みや本番検証はしていない。

### R1-01 — 要改善: 主催のみの終了卓が履歴に入らない

- 対象: r1 Batch 2/8。
- 問題: 個人画面は作成者/keeper/参加者の和集合と定義したが、手順の明示対象がgetUpcomingSessionsに偏り、履歴getHistorySessionsは参加者起点のまま。参加者行なしの主催卓が完了/中止すると消え、役割フィルターも整合しない。
- 根拠: `src/app/(main)/sessions/adapter.ts:getHistorySessions`（321–493、特に347–385）。親は関数本体を再確認し、参加者が0件なら即空結果になることを確認。
- Terra修正案: 履歴へ和集合を適用し、主催と参加を兼ねる場合の役割フィルターも決め、主催のみ・重複・keeper/player・ページ境界を検証。
- 判断: **採用**。
- r2反映: URL・データ契約、Step 2-1、検証条件。keeperフィルターは主催関係またはKEEPER参加、player/spectatorは実参加ロール、複数選択はOR。主催のみを架空PLAYERにしない。

### R1-02 — 要改善: カレンダーが一覧の最初のページに限定される

- 対象: r1 Step 6-1。
- 問題: UpcomingTabはsearchResult.sessionsだけをCalendarViewへ渡し、カレンダー中は追加取得を隠す。独立グループページングへ変えても20件以降の予定が現れない。既存getCalendarSessionsも参加者のみ。
- 根拠: `UpcomingTab.tsx:142–163`、`adapter.ts:getCalendarSessions`（499–588）、`CalendarView.tsx:37–68`。親も全3箇所を再確認。
- Terra修正案: 月範囲等の独立取得と主催和集合を明記し、20件超・主催のみ・月切替/復帰を検証。
- 判断: **採用**。
- r2反映: データ契約、Step 2-1/2-2、Batch 6。表示カレンダー42日分を一覧ページと独立取得し、API応答上限も考慮。月・選択日はnuqs、権限内の複数ブロックは開催日ごとに表示。専用calendar API・schema・テスト、制御されたCalendarView props、ファイル一覧へ統合。

### R1-03 — 要改善: 新しい詳細URLの操作後更新が未設計

- 対象: r1 Batch 4/7。
- 問題: 新設/recruitments/[id]で既存Actionsを使うが、revalidatePathは/sessions/[id]だけ。参加申請成功時にダイアログを閉じるだけのUIもあり、新URLとメモリ内一覧が古いままになる。
- 根拠: `sessions/[id]/actions.ts:applyToSessionAction`（325–358、354で既存パスのみ再検証）、`ParticipationRequestDialog.tsx:103`。親は全既存actionsのrevalidatePath呼び出しもrgで確認し、new/applications/scheduleにも派生があることを確認。
- Terra修正案: 両詳細URLと一覧スナップショットの更新契約・再検証/再取得を対象化。申請・取消・編集がリロードなしで反映されることを検証。
- 判断: **採用**。
- r2反映: データ契約、Step 6-2、新規Batch 7 Step 7-2、ファイル一覧・統合検証。共通サーバー再検証ヘルパー、クライアント成功通知、dirtyな既存読込範囲の再取得、失敗時ロールバック、既存サブページ再検証を含む。既存のフォーム・操作ロジックを複製しない。

### R1-04 — 要改善: タイムゾーンなし既存値の解釈が未定義

- 対象: r1 Step 1-2と日程契約。
- 問題: 確定ブロックはtimestamptz、fallbackのschedule_dateはTIMESTAMP。RPCは暗黙変換するため、offsetなし文字列に推測でZ等を足すと表示が9時間ずれる可能性がある。r1のJST固定という記述だけでは不十分。
- 根拠: `0013_add_game_schedule_slots.sql:7–8`、`0021_merge_game_schedules_into_game_sessions.sql:13`、`0022_fix_schedule_rpc_auth_and_type.sql:18,51`。親はmigration実文と現行 `SessionCard.tsx:formatDateTime` のnew Date依存を再確認。
- Terra修正案: ローカルDB timezone・RPC→REST・移行データの保存規則を確認し、offsetなしの解釈を明文化。同じ日程で閲覧権限別の表示と環境差を検証。
- 判断: **修正して採用**。
- 理由: 実DBの保存経緯は現在確認できない。表示改修でUTC/JSTや一括データ修復を推測しない。今回の互換規則として、offset付きは絶対時刻→JST、offsetなしsummaryは保存されたwall-clock年月日時分をそのまま表示し、環境依存のDate解析をしない。両者が同一瞬間だと保証したとは書かない。ローカル往復確認を実装時に行い、保存の不整合が判明しても別のデータ整合性対応とする。
- r2反映: 決定事項、専用の「offsetなしsummaryの互換規則」、Step 1-2、日程/検索/カレンダー境界。検証未実施であることを明記。

## 親による追加確認とr2改訂

- `SectionToc.tsx:31–105` はviewport基準のIntersectionObserverとscrollIntoView。既存APIを呼ぶだけでは独立ペイン内の現在地/スクロールが不確実なため、任意のコンテナrefを後方互換で追加する方針をStep 4-2へ統合。シナリオ単独詳細は既定動作を維持する。
- Batch 6が肥大化するため共通枠とActions再検証をBatch 7に分け、後続をBatch 8–11へ整理。要件トレース・ファイル一覧も更新。
- ユーザー回答により「片側時刻未定は今回は表示UIまで、保存・編集は別計画」を仮定から確定事項へ変更。

## Round 2 — r2

### 確認範囲・既存指摘の再判定

計画・採否記録と、追加されたカレンダー・更新・日時契約を実コードと再照合。実ブラウザ/DB timezone/RPC→REST/認証別実データは未確認。

| 既存ID | Terraの判定 | 親の確認 |
|---|---|---|
| R1-01 | 解消 | 履歴・カレンダー・役割フィルターへ反映済み |
| R1-02 | 一部解消、R2-01へ継続 | 20件依存は解消したが、後日の回の候補抽出に不足あり |
| R1-03 | 解消 | 共通再検証・メモリ内状態・失敗時まで反映済み |
| R1-04 | 条件付き解消 | offsetなしの明示規則と限界を確認。実装時のローカル保存規則確認は未実施の検証として残る |

### R2-01 — 要改善: 後日の確定ブロックだけが表示範囲に入る卓が脱落

- 対象: r2 Step 2-1。
- 問題: 現行getCalendarSessionsは最初の開始schedule_dateで検索する。取得後に全ブロックを展開しても、最初が42日範囲外で後日の回だけ範囲内の卓は候補に含まれない。
- 根拠: `sessions/adapter.ts:getCalendarSessions`（541付近のsummary範囲条件）、`schedule/confirm/adapter.ts:78–100`（最初の開始をsummary保存）。親も両方の実コードを確認済み。
- Terra修正案: 読めるブロックの範囲検索経路とsummary候補を和集合し、読取不可時だけsummaryへフォールバック。2回目だけ範囲内・月境界・重複・RLSを検証。
- 判断: **採用**。
- r3反映: データ契約とStep 2-1。ブロックoverlap検索→summary候補→ID和集合/本人関係とフェーズの再確認/ブロック一括取得の3段階を明記。終了00:00の半開区間、同一卓/日の重複除去、各取得経路の応答上限も検証する。

### R2-02 — 要改善: 登録日順とグループ固定順の競合

- 対象: r2 URL・データ契約、Step 2-1。
- 問題: 個人一覧は既存created_descをURLで保持する一方、グループ内をschedule_date順と固定していた。登録日順が無視される余地がある。
- 根拠: `UpcomingTab.tsx:115`、`searchParams.ts:26,42–43`、`interface.ts:96`。親は現行2ソートと履歴2ソートを再確認。
- Terra修正案: upcomingSortごとに各グループの順序・安定キーを明示し、両グループの両ソートとページ境界を検証。
- 判断: **採用**。
- r3反映: URL・データ契約のソート表、Step 2-1。date_ascは日程ありschedule_date/日程なしcreated_at、created_descは両方created_at DESC。グループ順は固定、ソートは内部に適用。履歴もdate_asc/date_descのnullable日時とtie-breakを明記。

### 親のr3補足整理

- ファイル棚卸しで存在しないToolsSectionと3一覧の各Storiesを「新規」として追加。Batch 6は計14ファイルを目安にし、500行/15ファイル超なら分割する規約を維持。
- SpeedDialPanel.tsxの認証/非認証分岐を確認し、募集のモバイル入口の変更先を候補から実在パスへ具体化。
- レビュー記録を計画と同じ追跡可能なディレクトリへ移動し、相互リンクを更新。

## Round 3 — r3

### 確認範囲と結果

Terraはr3計画・採否記録とカレンダー取得/並び順の実コードを照合し、**実装着手を妨げる新規指摘なし**と報告した。新規Storiesの区分、SpeedDialPanelの実在箇所、相互リンクも確認した。実ブラウザ・認証別DB・timezone/RPC→REST往復は未検証。

| 指摘 | 最終判定 | 根拠 |
|---|---|---|
| R1-01 | 解消 | 履歴・カレンダーの主催和集合と役割フィルター |
| R1-02 | 解消 | 独立範囲取得、全ページ取得、R2-01の抽出経路 |
| R1-03 | 解消 | 両URL再検証と詳細/一覧の更新契約 |
| R1-04 | 条件付き解消 | offsetなし互換規則は確定。実DBの保存規則確認は実装時検証として残す |
| R2-01 | 解消 | ブロックoverlapとsummary候補和集合、半開区間・RLS・重複の検証 |
| R2-02 | 解消 | ソート別のDB順序、グループ内適用、安定キー |

親は指摘対応と計画の対応箇所を最終照合した。最終レビュー後の変更は版・状態の表記と本結果記録だけで、実質的な設計変更はない。

## 現在の状態

**計画完成。** 初回4件・第2回2件を親が採否判断して本文へ統合し、最終の実質変更までTerraが再レビューした。未解決の製品仕様判断・重大指摘はない。R1-04に関する実DB保存規則の確認、権限別fallback/カレンダーの結果はStep 1-2/Batch 2・11で実装時に検証する。保存の不整合があっても推測の一括修復を行わないという範囲は確定済み。

実装・自動テスト・実ブラウザ検証・DB往復確認・コミットは未実施。「未定時刻は表示UIまで、保存・編集は別計画」はユーザー確認済み。
