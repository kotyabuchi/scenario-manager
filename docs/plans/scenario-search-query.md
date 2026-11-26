# シナリオ検索の分類と検索構文

## Context

シナリオ一覧の絞り込みに、モック（`docs/redegins/green-tone/mock/scenario-list.mock.html`）にあった「すべて／お気に入り／プレイ済み／未プレイ」の分類がない。また検索欄はシナリオ名の部分一致しかできず、作者やタグを文字で指定できない。

GitHub の Issue 検索のように、検索欄に `author:山田 tags:ホラー,探索` のような指定を書けるようにし、検索欄の文字と左の絞り込みを双方向に同期させる。

## 決定事項

| 項目 | 方針 | 理由 |
|------|------|------|
| 分類 | すべて／お気に入り／プレイ済み／未プレイ の4つ。件数付き | モックどおり（ユーザー確認済み） |
| 分類のデータ | `user_scenario_preferences.is_like`（お気に入り）・`is_played`（プレイ済み）。未プレイ＝プレイ済みでないもの | 詳細画面のボタンが既に書き込んでいる列を使う。スキーマ変更なし |
| 件数 | ログイン中の利用者の全シナリオに対する件数（他の絞り込み条件は反映しない） | モックの数字（すべて128＝プレイ済み34＋未プレイ94）が全体件数。条件ごとの集計クエリを避ける |
| 未ログイン | 「すべて」以外を押すとログインを促す（`useAuthPrompt`）。URL に分類が付いていたら結果0件＋ログインを促す空状態。件数は「すべて」だけ出す | 個人の記録は本人しか持たない |
| 構文のキー | `author:` `tag:`/`tags:` `system:`/`systems:` `players:` `time:` `is:` | 左の絞り込みでできることは全部文字でも書ける（ユーザー確認済み） |
| 値の書き方 | 複数はカンマ区切り（`tags:A,B`）。空白やカンマを含む名前は `"..."` で囲む。範囲は `players:2-4`、片側だけは `players:2-` / `players:-4`、1つだけは `players:3`（=3-3）。`time:` は時間単位。`is:` は `fav` `played` `unplayed` | GitHub 検索の書き方に合わせる |
| 名前の照合 | タグ・システムは名前の完全一致。大文字小文字・全角半角は区別しない（NFKC＋小文字化して比較）。`author:` は作者名の部分一致 | タグは ID に置き換えて左のチェックと同期させるため完全一致。作者は自由入力の列なので部分一致 |
| 未知のキー | `foo:bar` のように未知のキーは普通の語としてシナリオ名検索に回す | 名前に `:` を含むシナリオもあり得る |
| 存在しない名前 | 条件として残し、結果は0件。検索欄の下に「タグ『XXX』は見つかりません」 | ユーザー確認済み |
| 同期の向き | 双方向。正は URL。検索欄の表示＝URL の条件を構文に直した文字列。左で条件を変えると検索欄の文字も書き換わる。検索欄で Enter すると、書かれた条件で絞り込み全体を置き換える（書かれていない条件は外れる） | ユーザー確認済み（GitHub Issue 検索と同じ） |
| URL パラメータ | 既存の `systems` `tags` `minPlayer` `maxPlayer` `minPlaytime` `maxPlaytime` `q` に、`author`（文字列）・`is`（`fav`/`played`/`unplayed`、既定なし＝すべて）・`unmatched`（見つからなかった指定。例 `tags:XXX` を配列で保持）を追加 | 存在しない名前は ID にできないため、構文のまま別パラメータで持ち、検索欄に書き戻せるようにする |
| 構文の処理の置き場所 | `src/app/(main)/scenarios/searchQuery.ts`（純関数の parse / serialize） | UI・サーバーから独立させ、単体テストで網羅する |

## 前提条件

- 環境: 開発サーバーは 3000 番。E2E は `pnpm test:e2e:dev`（本番ビルドは別件の問題を解消済み）。
- データ: `user_scenario_preferences` に `is_like` / `is_played` がある。スキーマ変更なし。
- 事前実装: なし。

---

## Batch 1: 検索構文と URL パラメータ

検索欄の文字と条件（URL パラメータ）を相互に変換する純関数と、URL パラメータの追加。UI・サーバーは触らない。

### Step 1-1. URL パラメータの追加

- 対象ファイル: `src/app/(main)/scenarios/searchParams.ts`, `src/components/blocks/FilterPanel/useFilterDraft.ts`（`DEFAULT_FILTER`）
- 変更内容:
  - `filterParsers` に `author: parseAsString.withDefault('')`、`is: parseAsStringLiteral(['fav','played','unplayed'])`（null＝すべて）、`unmatched: parseAsArrayOf(parseAsString, ',').withDefault([])` を追加。
  - `FilterParams` 型と `DEFAULT_FILTER` を合わせて更新（`is` は `null`）。
  - 分類の値リストは `scenarioCategories` として export し、型 `ScenarioCategory` を導出する。

### Step 1-2. 検索構文の parse / serialize

- 対象ファイル: `src/app/(main)/scenarios/searchQuery.ts`（新規）, `src/app/(main)/scenarios/__tests__/searchQuery.test.ts`（新規）
- 変更内容:
  - `parseSearchQuery(text, { systems, tags }): FilterParams` … 文字列を条件にする。
    - 空白（全角空白を含む）で区切る。`"..."` 内の空白・カンマは区切らない。
    - キーは大文字小文字を区別しない。`tag`/`tags`、`system`/`systems` は同じ扱い。
    - タグ・システムは名前を NFKC＋小文字化して照合し ID にする。見つからない名前は `unmatched` に `tags:名前` / `systems:名前` の形で入れる。
    - `players:` / `time:` は範囲。不正な値（数字でない、min>max）は `unmatched` に入れずシナリオ名の語として扱う。
    - `is:` は `fav` `played` `unplayed` のみ。それ以外は語として扱う。
    - 同じキーが複数回出たら、タグ・システムは和集合、`author` `players` `time` `is` は後勝ち。
    - 残った語は空白1つで連結して `q` に入れる。
  - `serializeSearchQuery(params, { systems, tags }): string` … 条件を文字列にする。
    - 順序は `q` → `author:` → `system:` → `tags:` → `players:` → `time:` → `is:` → `unmatched` の各項目。
    - 名前に空白・カンマ・`"` を含むときは `"..."` で囲む（`"` は `\"`）。
    - ID が一覧にない（削除済み等）タグ・システムは出力しない。
  - テストで網羅する: 各キー、別名、大文字小文字・全角半角、引用符、カンマ区切り、範囲3形式、不正値、未知キー、存在しない名前、重複キー、空文字、`parse(serialize(x))` の往復一致。

### Review Checkpoint: Batch 1

- [ ] `pnpm check` 通過
- [ ] `pnpm vitest` 関連テスト通過
- [ ] `/review-diff` 実行
- [ ] 指摘修正
- [ ] レビュー通過後にコミット作成

## Batch 2: サーバー側の絞り込みと件数

### Step 2-1. 検索条件の型とアダプタ

- 対象ファイル: `src/app/(main)/scenarios/interface.ts`, `src/app/(main)/scenarios/adapter.ts`, `src/app/(main)/scenarios/searchParams.ts`（`toSearchParams`）
- 変更内容:
  - `SearchParams` に `authorName?: string`、`category?: ScenarioCategory`、`userId?: string`、`hasUnmatched?: boolean` を追加。
  - `searchScenarios`:
    - `hasUnmatched` が true なら即 0 件を返す。
    - `authorName` は `author` 列の部分一致（`ilike`）。
    - `category` があり `userId` が無ければ 0 件。ある場合は `user_scenario_preferences` から対象の `scenario_id` を取り、`fav`/`played` は `in`、`unplayed` は `not in`（プレイ済みが0件なら条件なし）。タグ AND の ID 絞り込みとは積集合を取る。
  - `getScenarioCategoryCounts(userId)` を追加: `{ all, fav, played, unplayed }`。`all` は全シナリオ件数、`unplayed = all - played`。`count: 'exact', head: true` で取得する。
  - `toSearchParams` に `author` / `is` / `unmatched` の変換を追加（`userId` は呼び出し側で付ける）。

### Step 2-2. API とページ

- 対象ファイル: `src/app/api/scenarios/search/route.ts`, `src/app/(main)/scenarios/page.tsx`, `src/app/(main)/scenarios/interface.ts`（`SearchResult`）
- 変更内容:
  - ログイン中の利用者を取得し（既存の `getUserByAuthUserId` を使う）、`userId` を検索条件に付ける。
  - `SearchResult` に `categoryCounts: { all: number; fav: number | null; played: number | null; unplayed: number | null }` を追加（未ログインは `all` 以外 `null`）。
  - API は `author` / `is` / `unmatched` を受け取る。
- テスト: `src/app/(main)/scenarios/__tests__/searchScenarios.test.ts` に作者・分類（お気に入り・プレイ済み・未プレイ・未ログイン）・`hasUnmatched` のケースを追加。既存のテストデータ作成の方法に従う。

### Review Checkpoint: Batch 2

- [ ] `pnpm check` 通過
- [ ] `pnpm vitest` 関連テスト通過
- [ ] `/review-diff` 実行
- [ ] 指摘修正
- [ ] レビュー通過後にコミット作成

## Batch 3: 絞り込みの分類と検索欄の同期

### Step 3-1. 分類の切り替え

- 対象ファイル: `src/components/blocks/FilterPanel/*`（`interface.ts` `FilterPanel.tsx` `useFilterState.ts` `useFilterDraft.ts` `styles.ts`）, `src/app/(main)/scenarios/_components/ScenarioFilters/*`, `ScenarioListPanel/*`, `ScenariosContent.tsx`
- 変更内容:
  - `FilterStateBase` に `setCategory(category: ScenarioCategory | null)` を追加し、両フックに実装（即時／ドラフト）。`activeFilterCount` に分類・作者を数える。`clearAll` で分類・作者・`unmatched` も外す。
  - `FilterPanel` に分類セクションを先頭に追加（`categoryCounts` を props で受け取ったときだけ表示）。4つの切り替え（`role="radiogroup"` 相当。既存部品で表せるなら RadioGroup / ToggleGroup を使う）に件数を添える。
  - 未ログイン（件数が `null`）で「すべて」以外を選ぶと `useAuthPrompt` でログインを促し、条件は変えない。
  - `ScenariosContent` は API の `categoryCounts` を保持して渡す。

### Step 3-2. 検索欄と条件の双方向同期

- 対象ファイル: `ScenarioListPanel/ScenarioKeywordSearch.tsx`, `ScenarioCompactPane/ScenarioCompactPane.tsx`, `useFilterDraft.ts`, `ScenarioCompactPane/activeFilters.ts`
- 変更内容:
  - 検索欄の値は「確定済みの条件を `serializeSearchQuery` した文字列」を初期値にし、入力中はローカルに保持する。確定済みの条件が変わったら（左の操作・戻る/進む）書き直す。
  - Enter で `parseSearchQuery` → 絞り込み全体を置き換えて確定（`commitWith` に全項目を渡す）。
  - `unmatched` があるとき、検索欄の下に「タグ『XXX』は見つかりません」等を `role="status"` で出す。
  - プレースホルダーを「シナリオ名・作者・タグで検索」にし、構文の例をヒントとして示す（`aria-describedby`）。
  - 2ペイン時の左ペインの検索欄も同じ処理にし、適用中の条件チップに作者・分類・見つからない指定を加える。
  - 分類が付いていて未ログインのときは、空状態に「ログインするとお気に入りやプレイ記録で絞り込めます」とログインボタンを出す。

### Step 3-3. Story と E2E

- Story: 分類セクション（ログイン中・未ログイン）、見つからない名前の表示、構文入りの検索欄。
- E2E（`e2e/scenarios/filter.spec.ts`）: `tags:<既存タグ名>` で検索すると左のタグがチェックされること、左でタグを外すと検索欄から消えること、存在しないタグ名で0件＋メッセージ、未ログインで「お気に入り」を押すとログインを促すこと。

### Review Checkpoint: Batch 3

- [ ] `pnpm check` 通過
- [ ] `pnpm vitest` 関連テスト通過
- [ ] `pnpm test:e2e:dev e2e/scenarios` 通過
- [ ] `/review-diff` 実行
- [ ] 指摘修正
- [ ] レビュー通過後にコミット作成

## Batch 4: 検索欄の補完とフィルター要素の強調表示

Batch 3 の検索欄（一覧・2ペイン左の両方）に、キーと値の補完と、フィルター要素の見た目の区別を足す。

決定事項（ユーザー確認済み）:

| 項目 | 方針 |
|------|------|
| 補完の対象 | キー（`author:` `tags:` `system:` `players:` `time:` `is:`）と、候補が分かっている値（`tags:` → タグ名、`system:` → システム名、`is:` → `fav` `played` `unplayed`） |
| 候補の表示 | 入力欄の下に一覧で出す。既定で一番上を選択 |
| キー操作 | ↑↓ で選択（端で先頭・末尾へ回る）、Tab と Enter で補完、Esc で候補を閉じる。候補がないときの Enter は検索 |
| 強調表示 | 文字の背景に色を敷く（GitHub の検索と同じ方式）。入力欄は普通の文字入力のまま |
| 見た目の正典 | `docs/redegins/green-tone/mock/search-completion.mock.html`。候補の選択中の行は淡い背景だけで示す（左の線は付けない） |
| 候補を開くきっかけ | 利用者の入力（文字の入力・削除、クリックや矢印キーでのカーソル移動）のときだけ。確定後の書き戻しや左の操作による同期では開かない。値まで書き終えた既知の値（例 `is:fav`）には候補を出さない |
| 書き戻し後の末尾 | 検索欄に確定済みの条件を表示するとき、空でなければ末尾に半角空白を1つ付ける（続けて書き足せるように。`serializeSearchQuery` 自体は変えない） |

### Step 4-1. 補完候補の算出（純関数）

- 対象ファイル: `src/app/(main)/scenarios/searchQuery.ts`（または同階層の `searchCompletion.ts`）, テスト
- 変更内容:
  - `getSearchCompletions(text, caret, { systems, tags }): { range: [start, end]; items: { label; insertText; description? }[] }` … カーソル位置の語を見て候補を返す。
    - `:` を含まない語で、いずれかのキーの先頭と一致（大文字小文字を区別しない、1文字以上）→ キーの候補（説明付き。例「author: 作者名」）。`insertText` は `author:` のようにコロンまで。
    - `tags:` `system:` の後ろ（カンマ区切りの最後の項目）→ 名前の候補。NFKC＋小文字化して前方一致を先に、部分一致を後に並べ、最大8件。既に同じ語に書いた名前は除く。空白・カンマを含む名前は `"..."` で囲んで挿入。
    - `is:` の後ろ → `fav` `played` `unplayed`（説明: お気に入り・プレイ済み・未プレイ）。
    - `author:` `players:` `time:` の値は候補なし。
  - 候補を適用した結果を返す `applySearchCompletion(text, completion, item): { text; caret }`。キーを補完したらカーソルはコロンの直後（値の候補が続けて出る）。値を補完したら後ろに空白を1つ足す。
  - テスト: キーの前方一致、別名、値の前方・部分一致の順序、カンマ区切りの途中、引用符が要る名前、`is:`、候補なしのキー、カーソルが語の途中にある場合。

### Step 4-2. 候補の一覧とキー操作

- 対象ファイル: Batch 3 の検索欄のコンポーネント（`ScenarioKeywordSearch.tsx`、2ペイン左の検索欄）, 必要なら共通化した `SearchQueryInput`（`_components/` 配下。2画面で使うため）
- 変更内容:
  - ARIA の combobox パターン: 入力に `role="combobox"` `aria-expanded` `aria-controls` `aria-activedescendant`、候補は `role="listbox"` / `role="option"`。アクセシブル名「フリーワード検索」は維持。
  - 日本語入力の変換中（`isComposing`）はキー操作を横取りしない。
  - 候補はマウスでも選べる（クリックで補完、フォーカスは入力欄に残す）。入力欄からフォーカスが外れたら閉じる。
  - 既存の部品で賄えるか先に確認する（Ark UI の Combobox は「値を1つ選ぶ」部品で、文中の語の補完には合わない見込み。合わなければ ARIA パターンで自作し、その理由をコメントに残す）。

### Step 4-3. フィルター要素の強調表示

- 変更内容:
  - 入力欄の背後に、同じ文字・余白・フォントの「写し」を重ね、Batch 1 の字句解析でフィルター要素と判定した範囲に角丸の背景色を敷く（写しの文字は透明。入力欄の背景は透明にし、文字とカーソルは入力欄のものを見せる）。
  - 入力欄の横スクロールに写しを追従させる。
  - 色はセマンティックトークン（例: 通常の要素は `bg.subtle` 系、見つからない名前は `bg.error` 系）。文字位置がずれるため、ブロックの左右に余白は付けない。
  - 写しは `aria-hidden`。

### Step 4-4. Story とテスト

- コンポーネントテスト: ↑↓・Tab・Enter・Esc、変換中の Enter を横取りしない、クリックで補完、キー補完後に値の候補が出る。
- Story: 候補一覧が開いた状態（キー・タグ・`is:`）、強調表示（通常・見つからない名前）。
- E2E: `ta` と入力 → Tab で `tags:` → 既存タグの先頭文字 → Enter で補完 → Enter で検索、左のタグにチェックが付く。

### Review Checkpoint: Batch 4

- [ ] `pnpm check` 通過
- [ ] `pnpm vitest` 関連テスト通過
- [ ] `pnpm test:e2e:dev e2e/scenarios` 通過
- [ ] `/review-diff` 実行
- [ ] 指摘修正
- [ ] レビュー通過後にコミット作成

## Batch 5: 否定（除外）の条件

「お気に入りしていない」「この作者以外」「このキーワードを含まない」「このタグを除く」のような除外を、検索欄で指定できるようにする。

決定事項（ユーザー確認済み）:

| 項目 | 方針 |
|------|------|
| 書き方 | 先頭に `-` を付ける（GitHub・Google と同じ）。`-tags:ホラー` `-system:CoC` `-is:fav` `-author:山田` `-深海`（キーのない語はシナリオ名に含まないもの） |
| OR | 今回は入れない。システムは従来どおり `system:A,B` が「A か B」、タグは `tags:A,B` が「両方含む」 |
| 分類の否定 | 検索欄だけで指定する。左の分類（ラジオ）には表示しない（`-is:fav` だけなら左は「すべて」のまま）。2ペイン左の条件チップには出す |
| タグ・システムの除外の左での表し方 | チェックボックスを3状態（含む／除外／指定なし）にし、検索欄と双方向に同期する |
| 3状態の操作 | A案: 1つのボックスを押すたびに「指定なし → 含む → 除外 → 指定なし」と巡る。除外の行は濃い灰に「−」の印と「除外」の札。操作の説明文は画面に出さない（ユーザー指示）。次の状態は読み上げで伝える |
| 見た目の正典 | `docs/redegins/green-tone/mock/search-exclusion.mock.html`（A案の部分。B案は不採用の比較用） |

提案（未確認。異論があれば実装前に変える）:

| 項目 | 方針 |
|------|------|
| 作者・キーワードの除外 | 左には欄がないので、検索欄と2ペイン左の条件チップだけで示す |
| 作者が空のシナリオ | `-author:` の除外対象にしない（含める） |

### Step 5-1. 構文と URL パラメータ

- 対象ファイル: `searchQuery.ts`, `searchParams.ts`, テスト
- 変更内容:
  - 否定の値を持つ URL パラメータを追加: `notSystems` `notTags`（ID の配列）、`notAuthor`（配列）、`notQ`（語の配列）、`notIs`（分類の配列）。見つからない名前の除外は `unmatched` に `-tags:XXX` の形で入れる（除外は見つからなくても結果を0件にしない。条件として無視し、メッセージだけ出す）。
  - parse / serialize / 字句解析の範囲（強調表示）/ 補完（`-` の後ろにもキーと値の候補）を否定に対応させる。同じ名前を含むと除外の両方に書いた場合は、後に書いた方を優先する。
  - 往復テストに否定のケースを加える。

### Step 5-2. サーバー側の除外

- 対象ファイル: `adapter.ts`, `interface.ts`, API, page
- 変更内容: システムの除外は `not in`、タグの除外は「そのタグを持つシナリオ ID」を `not in`、作者・シナリオ名は部分一致しないもの（作者が空のものは含める）、分類の除外は preferences の ID を `not in`（未ログインなら条件を無視せず0件。肯定の分類と同じ扱い）。

### Step 5-3. 左の絞り込みと表示

- タグ・システムのチェックボックスを3状態にする（A案）。押すたびに 指定なし → 含む → 除外 → 指定なし。Ark UI の Checkbox は indeterminate を持つが「除外」の意味とは別なので、見た目（濃い灰＋「−」＋「除外」の札）とアクセシブル名（例「グロ（除外）」）で状態を明示し、次に押すと何になるかも読み上げで分かるようにする。キーボード（Space）でも巡る。
- 強調表示: 除外の要素は、キーの前の `-` も含めて色みを抜いた灰で区別する（取り消し線・赤は使わない）。キーのない除外語（`-霧`）は `-` をキーと同じ濃さにする。
- 2ペイン左の条件チップに除外を言葉で出す（「−グロを除く」「−お気に入り以外」「−作者『山田』以外」「−『霧』を含まない」）。
- 補完: `-` の後にもキーの候補を出し、説明は「タグを除く」のように除外の言い方にする。

### Review Checkpoint: Batch 5

- [ ] `pnpm check` 通過
- [ ] `pnpm vitest` 関連テスト通過
- [ ] `pnpm test:e2e:dev e2e/scenarios` 通過
- [ ] `/review-diff` 実行
- [ ] 指摘修正
- [ ] レビュー通過後にコミット作成

## ファイル一覧

| ファイル | 種別 | Batch |
|---------|------|-------|
| `src/app/(main)/scenarios/searchParams.ts` | 変更 | 1, 2 |
| `src/app/(main)/scenarios/searchQuery.ts` | 新規 | 1 |
| `src/app/(main)/scenarios/__tests__/searchQuery.test.ts` | 新規 | 1 |
| `src/components/blocks/FilterPanel/useFilterDraft.ts` | 変更 | 1, 3 |
| `src/app/(main)/scenarios/interface.ts` | 変更 | 2 |
| `src/app/(main)/scenarios/adapter.ts` | 変更 | 2 |
| `src/app/(main)/scenarios/__tests__/searchScenarios.test.ts` | 変更 | 2 |
| `src/app/api/scenarios/search/route.ts` | 変更 | 2 |
| `src/app/(main)/scenarios/page.tsx` | 変更 | 2 |
| `src/components/blocks/FilterPanel/*` | 変更 | 3 |
| `src/app/(main)/scenarios/_components/ScenarioFilters/*` | 変更 | 3 |
| `src/app/(main)/scenarios/_components/ScenarioListPanel/*` | 変更 | 3 |
| `src/app/(main)/scenarios/_components/ScenarioCompactPane/*` | 変更 | 3 |
| `src/app/(main)/scenarios/_components/ScenariosContent.tsx` | 変更 | 3 |
| `e2e/scenarios/filter.spec.ts` | 変更 | 3 |

## 検証方法

- 自動: `pnpm check` / `pnpm vitest`（構文の単体テスト、アダプタのテスト、部品のテスト）/ `pnpm test:e2e:dev e2e/scenarios`。
- 手動（ブラウザ、1600×900）:
  1. 検索欄に `tags:<既存タグ> author:<作者の一部>` と入れて Enter → 左のタグにチェックが付き、結果が絞られる。
  2. 左でタグを外す → 検索欄から `tags:` が消える。
  3. `tags:存在しない` → 0件、検索欄の下にメッセージ。
  4. ログイン中に「お気に入り」→ 詳細でお気に入りにしたシナリオだけ出る。件数が表示される。
  5. 未ログインで「お気に入り」を押す → ログインを促す。
  6. 2ペイン（詳細を開いた状態）の左の検索欄でも 1〜3 が同じように動く。
