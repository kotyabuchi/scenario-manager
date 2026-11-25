# 募集・セッション画面 独立実装レビュー

対象: `session-discovery-workspace-redesign.md` r3、実装参照コピー `session-workspace-implementation-20261028-review-r1/files`。2026-10-29。独立 Terra 単独レビュー。開始時の既存差分と r1 manifest を区別し、HEAD 全体を今回の成果とは扱わない。指摘箇所の現行ファイルは r1 とハッシュ一致を確認した。実装は変更していない。

## Findings

### IR1-01 — P1: 所属セッション数に比例する巨大な IN 条件

`src/app/(main)/sessions/adapter.ts:341`、`:489`、`:506`、`:639`、`:652`、`:677`。getSessionScope は全 ID をページングで集約するが、予定・履歴・カレンダーは集約済み ID をそれぞれ単一の `.in()` に渡す。数百件以上でリクエスト URL が長くなり、プロキシやサーバーの URL 長制限を超えると件数取得自体が失敗し、当該画面全体が使えなくなる。応答の range ページングはリクエスト長を制限しない。履歴のシステム条件経路とカレンダーの候補取得も同様。DB 側で所属条件を適用するか、ID を制限付きに分割し全体の順序・件数・ページ境界を正しく統合する。多数 ID の入力とフィルター・後ページ・同値順を検証する。実環境の限界値は未測定。

### IR1-02 — P1: カレンダーがアカウント切替後も旧閲覧者の予定を保持

`src/app/(main)/sessions/_components/UpcomingTab/UpcomingTab.tsx:121`、`src/app/(main)/sessions/_components/CalendarView/CalendarView.tsx:69`、`:99`。remote CalendarView に viewerId が渡らず、effect の依存にも閲覧者がない。同じコンポーネントが維持されたままアカウント切替が発生すると events が旧ユーザーのままで再取得されず、旧予定が別アカウントの画面に残る。viewerId を受け、変更時に旧結果の表示を直ちに止め、旧要求を破棄して新ユーザーのデータを取得する。切替前の遅い応答と切替後の失敗も含め検証する。実認証 E2E は未実施であり、この発生条件はコンポーネントが維持される場合のコード上の判定。

### IR1-03 — P2: カレンダー月変更失敗時に前月の結果を現在月に見せる

`src/app/(main)/sessions/_components/CalendarView/CalendarView.tsx:77`、`:94`、`:105`。月変更時に events は残り、失敗時もエラーと並んでグリッドが旧結果で描画される。42日表示は隣月と重なるため、前月の取得結果が現在月の完全な予定のように見え、追加された予定を見落としうる。表示データを対象月と紐付け、不一致の結果は新要求中・失敗中に隠し、再試行成功後にのみ表示する。月変更時の遅延・失敗・再試行を検証する。

### IR1-04 — P2: 追加ページ失敗の「再試行」が失敗した操作を再実行しない

`src/app/(main)/sessions/_components/useSessionResults.ts:128`、`:135`。追加取得の失敗時には state.pages が成功済みページ数のままで、retry はそのページ数を先頭から再取得する。再試行成功後も次ページは増えず、ユーザーは再度「もっと見る」を押す必要がある。失敗した要求のページ数と append 状態を保持し、その操作を再試行する。2ページ目失敗→再試行成功で既存の重複なしに追加されるテストを設ける。

## Part A: 計画充足度

DONE は対象の実装経路が存在し、今回の限定調査で具体的な不足を見つけなかったことを示す。すべての受入条件を実環境で検証済みという意味ではない。実DB・E2Eを含む検証が残る Step は PARTIAL とした。

| Step | 状態 | 根拠・残り |
|---|---|---|
| 1-1 URL | PARTIAL | routeState・旧URL移行あり。不正値の最終点検が進行中 |
| 1-2 日程 | PARTIAL | sessionSchedule と単体テストあり。実DB/RPC往復未検証 |
| 2-1 和集合/ページ | PARTIAL | getSessionScope・DB順序・calendar候補和集合あり。IR1-01、実RLS未検証 |
| 2-2 API | PARTIAL | 各APIと失敗経路あり。IR1-01、実DB権限境界未検証 |
| 3-1 日時行 | DONE | SessionSchedule・Stories、表示用変換あり |
| 3-2 カード | DONE | SessionCard/List、2列と選択表示、Stories・ブラウザ計測あり |
| 4-1 詳細モデル | PARTIAL | 共通 loadSessionDetailView と許可列 DTO。実権限別RSC未検証 |
| 4-2 詳細フレーム | DONE | 既存フェーズと TOC、独立スクロールのブラウザ確認あり |
| 5-1 埋め込み | PARTIAL | 既存部品の embedded 表示あり。実操作全権限は未検証 |
| 5-2 履歴/TOC | PARTIAL | 連続構成・ペイン TOC の計測あり。長文/境界幅全状態未検証 |
| 6-1 一覧状態 | PARTIAL | useSessionResults・viewer別キャッシュ・要求世代あり。IR1-02〜04、復帰の遅延ケース未検証 |
| 6-2 更新 | PARTIAL | dirty version・再取得経路あり。実操作後の一連の更新未検証 |
| 7-1 枠 | PARTIAL | SessionWorkspace・復帰実装あり。2秒後のフォーカス代替と遅い取得の統合挙動未検証 |
| 7-2 Actions | PARTIAL | 共通再検証ヘルパーあり。成功/失敗別の実操作と重複取得点検進行中 |
| 8-1 募集ルート | PARTIAL | 一覧/直接詳細あり。実Next/auth統合未検証 |
| 8-2 募集割り込み | PARTIAL | slot一式あり。実Next遷移/戻る/ログイン統合未検証 |
| 9-1 個人/履歴 | PARTIAL | 個人・履歴・LoginPromptあり。実認証切替未検証、IR1-02 |
| 9-2 特殊サブルート | PARTIAL | slot reset と既存サブルートあり。実ブラウザ直接URL・遷移未検証 |
| 10-1 ナビ | DONE | SideMenu/BottomNav/SpeedDial と関連テストの報告あり |
| 10-2 関連リンク | PARTIAL | ホーム等リンク移行あり。全導線の実ログイン往復未検証 |
| 11-1 統合検証 | PARTIAL | Storybook browser テスト一部成功。実Next/auth/DB E2E未実施 |
| 11-2 最終確認 | PARTIAL | PC/mobile画像・DOM計測と初版 typegen/tsc 成功の報告あり。最終版のビルド等進行中 |

暫定 DONE 4/22、PARTIAL 18/22、MISSING 0。未検証を不足の確定と混同しないため品質評価は保留。計画レビュー R1-01〜04、R2-01〜02 の設計に対応する実装経路は存在するが、R1-01/02 は IR1-01、R1-03 は実操作検証、R1-04/R2-01 は実DB検証が残る。R2-02 の順序は adapter の DB order を確認。

## Part B: サービス品質

| 観点 | 評価 | 根拠 |
|---|---|---|
| B1 エラー処理 | WARN | API エラーと空を区別する経路あり。IR1-03/04 の復旧挙動に不足 |
| B2 エッジ/空 | WARN | 月切替・大量所属で IR1-01/03。RLS fallback 実DB未検証 |
| B3 読込/状態 | WARN | ロード表示・古い要求の拒否あり。IR1-02〜04、遅い復帰未検証 |
| B4 セキュリティ | WARN | DTO は非managerメモを除外し参加者列を限定。IR1-02 の旧閲覧者表示、実RSC/RLS検証未了 |
| B5 性能 | WARN | ブロックはバッチ取得。IR1-01 の無制限 IN、初回重複取得は主担当が点検中 |
| B6 アクセシビリティ | WARN | TOC 独立スクロール・aria-current のブラウザ確認報告あり。復帰フォーカスやキーボード全経路は未検証 |
| B7 テスト | WARN | スキーマ・DTO・query mock・復帰・Storybookブラウザの成功報告あり。実DB/auth E2E・本指摘の回帰テスト未了 |
| B8 規約 | WARN | スタイル分離・Stories あり。対象全体の最終Biome確認は進行中 |

## 検証範囲と限界

親から提供された結果: 初版 typegen/tsc 成功、URL・日程・DTO・calendar schema・query mock 等の単体テスト成功、Storybook のパネル3件成功。1920×1080 は 924px の2ペイン/24px gap、390×844 は詳細表示、TOCは詳細のみスクロール、横overflow/pageerrorなし。これらは報告された結果で、本レビューで再実行していない。最終変更後の再実行やビルドは進行中。

ローカル Docker/実DB がないため SQL/RLS・timezone/RPC 往復、実Next/auth 操作 E2E、権限別RSCとアカウント切替は未検証。本番DB・デプロイ・依存更新は行っていない。未定時刻の保存編集・DB/RPC/RLS変更はユーザー確定の対象外。今回のレビューは重要経路を優先した限定的静的調査であり、全116ファイルの全行を検証したという意味ではない。指摘修正後は同一レビュアーが変更版を再確認する。

---

## Round 2 — 修正後の独立再レビュー

対象は r2 参照コピー（baselineから132ファイル、r1から29ファイル更新）と凍結された現行 app ソース。主要確認対象の adapter、CalendarView、useSessionResults、履歴 page は r2 コピーとハッシュ一致。親は IR1-01〜04 をいずれも採用し修正した。以下の解消判定はコードと提供されたテスト結果に基づき、実DBや認証 E2E の成功を意味しない。

| 前回指摘 | 判定 | r2 根拠 |
|---|---|---|
| IR1-01 巨大 IN | 解消 | `adapter.ts:315` の100 ID分割、`:324` の chunk 別 count・同じ DB 順序の先頭から offset+limit 取得、全体マージと slice。所属IDは重複排除済み。履歴システム候補、カレンダー、ブロックも分割。205件/3分割の順序、NULL末尾、同値、後ページ、count、ID上限の mock 6件成功の報告あり。実Postgresの順序・権限は未検証 |
| IR1-02 閲覧者切替 | 解消 | `UpcomingTab.tsx:129` で viewerId を渡し、`CalendarView.tsx:97` 以降で閲覧者・年月を結果へ付与、描画時も照合。effect cleanup が旧要求を abort し、abort 無視の応答も signal で棄却。切替実認証は未検証 |
| IR1-03 月変更失敗 | 解消 | `CalendarView.tsx:134` 以降、異なる閲覧者/月や読み込み中・エラー中の結果を表示しない。再試行と失敗を区別するテストあり |
| IR1-04 追加取得再試行 | 解消 | `useSessionResults.ts:26`、`:89`、`:146` で失敗操作のページ・append を保持して再試行。条件・閲覧者変更時には破棄。追加失敗・同 offset 再試行、条件変更後の操作のテストあり |

調査範囲で新規の具体的な必須指摘は確認しなかった。分割取得の各 chunk の上位 `offset + limit` から全体の上位を作る方式は、各 chunk が同一の安定順を返す前提でページ境界を満たす。DB側と JavaScript 側の比較の一致は mock のみでは保証できず、実DBの並び順検証を残す。Calendar の閲覧者/年月による照合と cleanup、失敗操作と条件変更の関係を静的に確認した。履歴 roles/statuses は初回とクライアントで許可値に絞り、旧 tab は互換ルートがある。SessionDetailContent は既存 SessionPhaseStepper と SessionActions を呼び出す。E2Eの更新は URL互換・履歴・ナビ・ライフサイクル等を含むが、収集成功は実行成功ではない。

### Part A 再評価: 実装と実環境検証を分離

「実装あり」は今回の限定レビューで対応する経路を確認し、明白な欠落を見つけていないことを示す。各経路の実環境の正しさを保証するものではない。

| Step | 実装評価 | 実環境で残る確認 |
|---|---|---|
| 1-1 URL | 実装あり | 旧URL、不正値、ログイン復帰の実Next遷移 |
| 1-2 日程 | 実装あり | ローカルDB timezone/RPC→REST往復 |
| 2-1 和集合/ページ | 実装あり | DBでの多数ID・順序・ページ境界・RLS |
| 2-2 API | 実装あり | 実認証別の権限・エラー・件数 |
| 3-1 日時行 | 実装あり | 実データと各境界の表示確認 |
| 3-2 カード | 実装あり | 実データの長文・選択遷移 |
| 4-1 詳細モデル | 実装あり | 権限別RSC・DB失敗・非公開列 |
| 4-2 詳細フレーム | 実装あり | 実操作による全フェーズの回帰 |
| 5-1 埋め込み | 実装あり | 全権限での編集・失敗・保存操作 |
| 5-2 履歴/TOC | 実装あり | 実Next詳細でのキーボード・境界幅 |
| 6-1 一覧/復帰 | 実装あり | 20件以降・遅いAPI・アカウント切替の実往復 |
| 6-2 更新 | 実装あり | 実操作後の全一覧・calendar再取得 |
| 7-1 共通枠 | 実装あり | 実Nextで戻る/進む・長い描画待ち時の位置とフォーカス |
| 7-2 再検証 | 実装あり | 成功/失敗別の実Actionsと二重取得 |
| 8-1 募集 | 実装あり | 直接詳細・認証・DB失敗の実Next確認 |
| 8-2 募集割り込み | 実装あり | 実Nextでカード切替・戻る・ログイン復帰 |
| 9-1 個人/履歴 | 実装あり | 実認証・アカウント切替とデータ隔離 |
| 9-2 特殊サブルート | 実装あり | 履歴からの割り込みとサブページ往復の実Next確認 |
| 10-1 ナビ | 実装あり | 実ログイン別の全導線 |
| 10-2 関連リンク | 実装あり | 共有リンク・ログイン後復帰 |
| 11-1 統合検証 | 部分実施 | Playwright 151件の収集は成功、実Next/auth/DB E2Eは未実施 |
| 11-2 画面/ビルド | 部分実施 | Cloudflare build は Windows の colon ファイルコピー EINVAL で失敗。WSLアクセス不可。実境界幅・実DB確認は未了 |

### Part B 再評価

| 観点 | r2 所見 |
|---|---|
| B1 エラー処理 | IR1-03/04 対応。実DB/APIの失敗注入は未検証 |
| B2 エッジ/空 | 多数ID・NULL・旧月・再試行は mock/コンポーネントテスト。実DBの境界は未検証 |
| B3 読込/状態 | 旧閲覧者/月の表示抑止と古い応答の破棄を確認。遅い実APIでの復帰は未検証 |
| B4 セキュリティ | 閲覧者キーと DTO を確認。実RLS/RSC、認証切替の確認が必要 |
| B5 性能 | INを100 IDに制限し順序を統合。大量データ時の応答時間は未測定 |
| B6 アクセシビリティ | 既報の TOC/aria-current と復帰単体テストあり。実Nextでのキーボード/フォーカス未検証 |
| B7 テスト | 追加の query mock 6件、状態・query・不正値19件、復帰3件、Storybook browser 3件の成功報告。実DB/auth E2Eは未実施 |
| B8 規約 | 変更範囲の Biome 成功報告。既存フェーズ部品を再利用 |

### 検証結果と引き渡し上の制約

親の報告による最終 app 版の `next typegen` / `tsc` は終了0、`pnpm build` はローカルダミー Supabase URL とフォント取得可能な環境で終了0。Cloudflare build はコンパイル後、Windows の `.next/standalone` への `node:util` 等 colon を含むファイルコピーで EINVAL / exit 1、WSLもアクセス拒否であり、**Cloudflare bundle は未通過**。本レビューではこれらを再実行していない。

親が追加した NuqsTestingAdapter で3一覧の Default/Empty/Loading/Failed × PC/mobile の24ケースを実ブラウザ検証し、Storybook render error・実行時 error・横overflowなし、Failed のエラー文言を確認した。成果物は `output/playwright/session-workspace-20261028/list-results.json` と画像。実DB・RLS・認証Next往復、20件以降の実 E2E、履歴割り込み、RPC/timezone は引き続き未検証。保存編集・DB/RPC/RLSの変更は対象外。本番操作、デプロイ、依存更新は行っていない。

コード上の前回4指摘は解消し、新規の必須指摘はない。ただし実環境未検証と Cloudflare build 失敗が残るため、リリース可能性はこのレビューだけでは判定できない。

## 親の採否 — r1時点の記録

以下は初回r1時点の判断記録。親は各シンボルを再確認し、4件すべてを採用して修正と回帰テストを依頼した。最終状態は上記Round 2と末尾の最終確認を参照。

| ID | 判断 | 確認根拠・対応方針 |
|---|---|---|
| IR1-01 | 採用・対応中 | getUpcomingSessions/getHistorySessions/getCalendarSessionsの各.inへ全IDを渡すことを確認。URL上限の実測値は未確認だが、rangeでは入力長が減らない。分割時はDBの順序・全体件数・offset/limitを保持し、単純連結はしない |
| IR1-02 | 採用・対応中 | CalendarViewのremote effectがviewerIdを持たず、依存に月/retry/revisionしかないことを確認。同じmounted treeで切替時に旧結果を表示しないよう、閲覧者キーと要求破棄を追加 |
| IR1-03 | 採用・対応中 | 月変更時のsetLoadingのみでeventsを残し、error後もeventsをグループ化することを確認。対象月に結びつかない結果を描画せず、成功/失敗/再試行を分ける |
| IR1-04 | 採用・対応中 | retryが成功済みstate.pagesを再取得することを確認。失敗したappend要求の対象ページ・操作を保持し、再試行で追加ページが増えることを検証 |

この方針に従い、同じ独立レビュアーがRound 2で修正版を再確認した。r1の指摘と評価は履歴として保持している。

## 親の最終確認（2026-10-29）

- 実装担当とは別の **gpt-6.1-terra / high** にr1・r2の独立レビューを委譲した。IR1-01〜04はすべて採用・修正し、r2でコード上の解消と新規必須指摘なしを確認した。
- r2後に変更されたアプリファイルは15件。r2参照コピーの同15件へ同じBiomeを適用した比較結果が現行と全バイト一致し、整形・import整理だけであることを確認した。r2参照コピーは上書きしていない。親も変更パスがこの15件だけであることを確認した。
- 比較用コピーをすべてリポジトリ外へ退避した最終状態で、親が `pnpm exec tsc --noEmit --incremental false` を実行し、自然終了コード0を確認した。最終の対象Biomeも成功。
- 3一覧StoriesのNuqs adapter補完後、通常・空・読込中・失敗の24ケースをPC/スマホで描画確認済み。型検査、単体テスト、Storybookブラウザ検証、Nextビルドの結果と、実DB/認証E2E未実施・Cloudflareビルド失敗を混同していない。
- **コード実装と独立レビューは完了。** 実DB/RLS・認証を伴うNext往復・実データの大量ページ/履歴割り込み等は未検証、Cloudflare bundleはWindowsコピーエラーで未通過。これらの制約が解消した、または本番リリース可能とする結論ではない。コミット・DB変更・デプロイは行っていない。
