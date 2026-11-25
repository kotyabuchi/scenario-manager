# 淡い緑トーン デザイン変更の記録

> 対象: シナリオ一覧・詳細（モック起点）と、それに伴う全体トーン（背景・SideMenu・本文色）の変更。
> 調整値の正典は `src/styles/tokens/tone.ts` の `TONES.green`。本資料は決定の経緯と調整方法をまとめる。

## 1. 概要

シナリオ一覧・詳細のモックを起点に、画面全体のトーンを「淡い緑のフロスト調・影なし」へ変更した。反映範囲は全体の背景、SideMenu、本文色、およびシナリオ一覧・詳細画面である。他画面のカードなどは今後順次移行する。

- 面は影ではなく明度差と 1px 境界線で区切る。
- ホバーで要素を動かさず、背景色と境界線色の変化（140ms）だけで示す。
- 主ボタンは深緑（oklch 0.38）に統一し、ニュートラルは青灰から淡い緑へ移した。

## 2. 経緯（決定の流れ）

- 参考画像（Planner/Todo アプリ。淡い青灰のフロスト調、濃紺のアクティブ要素、斜線地の選択行、細線アイコン）のトーンで、一覧・詳細のモックを作成した（1920x1080）。
- 影を外した。すると全体がのっぺりした。影ありは「AI Slop 感」があるという懸念もあった。
- ホバーで要素が上に浮く動きは「動きすぎ」と判断し、不採用とした。
- 中間案として「影なし＋面の明るさの差＋1px 境界線＋動かないホバー（背景色・境界線色の変化）」を採った。
- ホバーの薄い斜線は不要と判断した。背景色だけで状態が分かるためである。代わりにラベルへのホバー下線を全クリック要素に展開した。斜線は「選択中」だけに残した。
- 色を青系から淡い緑へ変えた。OKLCH で色相を約 240 から 155 へ回した。
- 緑は同じ彩度でも青より色を強く感じる。青みの灰は無彩色に見えやすいが、緑みの灰は色として気づかれやすい。そこで彩度を 0.5 倍にした。
- 灰色すぎたため、明るい色（明度 0.7 以上）だけ白との差を 2 割詰めて明るくした。文字色（暗い色）は変えず、コントラストを維持した。
- 主ボタンのアクセント色は 4 候補（墨緑・深緑・ブランド緑・藍）から「深緑 oklch(0.38 0.055 155)」に決めた。決め手は次の通り。面と同じ色相で「緑」と分かる最小限の彩度であること。白文字が読める明度であること。ブランド緑は淡い面の上で浮くこと。
- 詳細を開いている間に絞り込みへ行けない問題があった。これに対し、左ペインに「一覧に戻る」リンク、適用中の条件チップ、一時的に重ねて開く絞り込みパネルを追加した。

## 3. デザイン原則

| 原則 | 具体 |
|------|------|
| 影なし | 面は明度差（bg.page < bg.panel < bg.card）と 1px 境界線（border.paper）で区切る。浮かせる影は SideMenu など本当に浮くものだけに限る |
| ホバーで動かさない | 背景色・境界線色・下線色を 140ms で変えるだけ。translate や scale は使わない |
| ホバー下線 | `group` と `_groupHover` で、ラベルに下線を出す。下線色は透明から `border.underline` へ変化させる |
| 斜線は選択中のみ | 選択中の行・項目にだけ斜線地を使う。ホバーでは使わない |
| フォーカス | `borders.focusRing`（2px リング、accent.500）を使う |
| 主ボタン | 塗りは `primary.default`（深緑）。ホバー・押下で `hover` / `active` へ段階的に暗くする |
| 境界線 | 基調はボーダーレスだが、同じ高さの面どうしの区切りには 1px 境界線を使う（既存の border 方針に準拠） |

## 4. 面の階層

面は明るい順に次の 3 層を基本とする。

| 層 | トークン | 値（生成後） | 用途 |
|----|---------|-------------|------|
| ページ背景 | `bg.page` | mist.150 | 画面全体の地 |
| パネル | `bg.panel` | whiteA.45（白 45% の半透明） | ページ背景の上に置く大きな領域。中にカードを置く |
| カード | `bg.card` | mist.0 | 最も明るい面。一覧カード・詳細の統計タイルなど |

その他の面は次の通り。

- 補助ボタン・情報タイル: `bg.sunken`（mist.50）
- タグ・チップ: `bg.subtle`（mist.75）
- 件数バッジ: `bg.muted`（mist.100）
- 行ホバー: `bg.hover`（白 45% を重ねる）

**注意（明度差方式の制約）**: パネル（白 20% の半透明）の中ではカードの明度差が小さくなる。そのため、パネル内の選択色とホバー色は一段暗くする必要がある。例として絞り込みパネル内では、ホバーを `#f3f6f4` 相当、選択を `#edf1ee` 相当にする（モック `scenario-detail.mock.html` の `#filter-panel` 規則を参照）。

## 5. トーンの調整方法

調整は **`src/styles/tokens/tone.ts` の `TONES` だけ** を変える。`colorValues.ts` や `semanticTokens.ts` は直接触らない。以下の `TONE` は `TONES.green`（既定のトーン）を指す。

`TONES.blue` は最初のモック（青灰のニュートラル＋濃紺 `#2c3a52`）の値で、色相 240・彩度倍率 1・持ち上げ 0、アクセントは oklch(0.347 0.0462 260) である。PandaCSS の `themes`（`panda.config.ts`）として出力し、`<html data-panda-theme="blue">` のときだけ mist / accent の CSS 変数を差し替える。画面右上の配色トグル（`src/components/blocks/ToneToggle`）で切り替え、選んだ配色は localStorage の `tone` に保存する。`TONES` の対象外の色（下記）は切り替わらない。

### 5.1 TONE の各値

| 値 | 現在 | 意味 | 変えると何が起きるか |
|----|------|------|---------------------|
| `hue` | 155 | ニュートラル（mist）の色相 | 240 前後にすると青灰に戻る。緑へ振るほど緑みが出る |
| `chromaScale` | 0.5 | mist の彩度の倍率 | 0.6 にすると緑みが増す。0 にすると無彩色の灰になる。1.0 にすると色が強く出る |
| `lightLift` | 0.2 | 明るい色を白へ寄せる割合 | 0.3 にするとより白っぽくなる。0 にすると元の明度に戻る |
| `liftFrom` | 0.7 | `lightLift` を効かせる明度の下限 | 上げると持ち上がる面が減る。下げすぎ注意（後述） |
| `accent.hue` | 155 | 主ボタン等の色相 | 変えるとアクセントだけ色相が変わる（mist とは独立） |
| `accent.chroma` | 0.055 | アクセントの彩度 | 上げると「緑」が強くなる。下げると灰寄りになる |
| `accent.lightness` | default 0.38 / hover 0.33 / active 0.29 | 主ボタンの 3 段階の明度 | 白文字のコントラストに直結する。下げると読みやすさが増すが沈んで見える |

**注意点**:

- `liftFrom` を 0.51 以下にすると `mist.600`（補足テキスト、明度 0.510）まで持ち上がる。その結果、補足テキストのコントラストが落ちる。`liftFrom` は 0.7 付近を維持することを推奨する。
- `accent` の彩度倍率（`chromaScale`）は効かない。アクセントは `accent.chroma` で直接指定する。
- `TONE` の対象外として直書きされている値がある。`colorValues.ts` の `canvas`、`paper`、`paperBorder`、`lightGreen` は `TONE` を経由しない。`gray`（H=265 の青みグレー）と `green`（ブランド緑、H=148）も `TONE` の対象外である。テキスト色や入力欄などは `gray` を参照しているため、トーン変更時はこれらも確認すること。

### 5.2 生成の流れ

```
src/styles/tokens/tone.ts
  TONE（hue / chromaScale / lightLift / liftFrom / accent）
   │
   ├─ MIST_BASE（基準の L・C。段階 0〜900）
   │    └─ 彩度 × chromaScale、明度 ≥ liftFrom は lightLift で白へ寄せる
   │         → mistColorValues（OKLCH 文字列）
   │
   └─ accentColorValues（TONE.accent の 3 段階明度 × 彩度 × 色相）
        │
        ▼
src/styles/tokens/colorValues.ts
  mist / accent を取り込む（canvas / paper 等は直書き）
        │
        ▼
src/styles/semanticTokens.ts
  bg / text / border / primary / sideMenu / borders.focusRing が
  {colors.mist.*} と {colors.accent.*} を参照する
        │
        ▼
コンポーネント（styles.ts）
  semantic トークン名のみを参照する（生の色値は書かない）
```

**変更後の手順**: `TONE` を変更したら `pnpm prepare` を実行して PandaCSS のコードを生成し直す。Storybook は再起動せず、ハードリロードで反映を確認する（メモリ方針）。

### 5.3 mist の各段階

基準値（`MIST_BASE`）の明度は、`lightLift` を適用した後の値を示す。基準 C は調整前、生成 C は `chromaScale`（0.5）を掛けた後の概算である。

| 段階 | 生成後 L | 基準 C | 用途（tone.ts のコメント） | semantic での参照（現状） |
|------|---------|-------|---------------------------|--------------------------|
| 0 | 0.987 | 0.0034 | 最も明るい面（カード） | `bg.card`、`card.bg` |
| 25 | 0.982 | 0.0059 | サイドメニュー | `sideMenu.bg` |
| 50 | 0.970 | 0.0076 | 一段沈んだ面（補助ボタン・情報タイル） | `bg.sunken` |
| 75 | 0.954 | 0.0101 | タグ・ホバー面 | `bg.subtle`、`sideMenu.itemBgHover` |
| 100 | 0.936 | 0.0136 | 件数バッジ・選択中のメニュー項目 | `bg.muted`、`sideMenu.activeItemBg` |
| 150 | 0.913 | 0.0144 | ページ背景 | `bg.page` |
| 200 | 0.914 | 0.0154 | 面の境界線 | `border.paper` |
| 300 | 0.855 | 0.0236 | ホバー時の境界線 | `border.paperStrong` |
| 400 | 0.820 | 0.0260 | 未チェックのチェックボックス枠 | 直接の semantic 参照なし |
| 450 | 0.799 | 0.0277 | ホバー下線 | `border.underline` |
| 600 | 0.510 | 0.0322 | 補足テキスト | `text.secondary` |
| 700 | 0.395 | 0.0359 | 弱めの本文 | 直接の semantic 参照なし |
| 800 | 0.347 | 0.0462 | 本文 | `text.body`、`sideMenu.inactiveItem*` |
| 900 | 0.221 | 0.0347 | 見出し | `text.title`、`sideMenu.activeItem*` |

accent（色相 155、彩度 0.055）の 3 段階は次の通り。

| 段階 | 明度 | 用途 | semantic での参照 |
|------|------|------|------------------|
| 500 | 0.38 | 通常（主ボタン、選択中、チェック、スライダー） | `primary.default`、`border.primary`、`borders.focusRing`、`sideMenu.brand` |
| 600 | 0.33 | ホバー | `primary.hover`、`border.primaryHover` |
| 700 | 0.29 | 押下 | `primary.active` |

## 6. トークン一覧（追加・変更）

「変更前」は旧 semanticTokens の参照先である。`colors.` は省略した。

### 6.1 背景（bg）

| トークン | 参照先（新） | 用途 | 変更前 |
|---------|-------------|------|-------|
| `bg.page` | mist.150 | ページ背景 | canvas |
| `bg.card` | mist.0 | カード面の背景 | paper |
| `bg.panel` | whiteA.45 | パネル背景（半透明） | （新規） |
| `bg.sunken` | mist.50 | 補助ボタン・情報タイル | （新規） |
| `bg.subtle` | mist.75 | タグ・チップ | （新規） |
| `bg.muted` | mist.100 | 件数バッジ | （新規） |
| `bg.hover` | whiteA.45 | 行のホバー | （新規） |
| `bg.cardHover` | white | カード・面のホバー時の面 | （新規） |

### 6.2 テキスト（text）

| トークン | 参照先（新） | 用途 | 変更前 |
|---------|-------------|------|-------|
| `text.title` | mist.900 | タイトル・見出し | gray.900 |
| `text.body` | mist.800 | 本文・ラベル | gray.800 |
| `text.secondary` | mist.600 | 補足・サブテキスト | gray.700 |

### 6.3 境界線（border）

| トークン | 参照先（新） | 用途 | 変更前 |
|---------|-------------|------|-------|
| `border.paper` | mist.200 | 面（カード・検索欄など）の 1px 境界線 | paperBorder.100 |
| `border.paperStrong` | mist.300 | 面のホバー時・強調時の境界線 | （新規） |
| `border.underline` | mist.450 | ホバー時の下線色 | （新規） |
| `border.underlineOnDark` | whiteA.60 | 濃い地（主ボタン）の上の下線色 | （新規） |
| `border.hatch` | mist.400 を 22% に薄めた色（color-mix） | 選択中に重ねる斜線の線色 | （新規） |
| `border.primary` | accent.500 | 主要な強調の境界線 | green.500 |
| `border.primaryHover` | accent.600 | 同ホバー | green.600 |
| `border.focus` | accent.500 | フォーカス時の境界線 | green.500 |

### 6.4 主色（primary）

| トークン | 参照先（新） | 用途 | 変更前 |
|---------|-------------|------|-------|
| `primary.default` | accent.500 | 主ボタンの塗り、選択中、チェック | green.500 |
| `primary.hover` | accent.600 | 同ホバー | green.600 |
| `primary.active` | accent.700 | 同押下 | green.700 |

`primary.50` から `primary.900` は緑スケール（green）の別名のまま変えていない。淡い地（50 から 200）は従来の緑を使う。

### 6.5 カード（card）

| トークン | 参照先（新） | 用途 | 変更前 |
|---------|-------------|------|-------|
| `card.bg` | mist.0 | カードの背景 | paper |

### 6.6 サイドメニュー（sideMenu）

| トークン | 参照先（新） | 用途 | 変更前 |
|---------|-------------|------|-------|
| `sideMenu.bg` | mist.25 | SideMenu の背景 | paper |
| `sideMenu.brand` | accent.500 | ロゴ部分の地 | green.700 |
| `sideMenu.activeItemBg` | mist.100 | 現在地の項目の地 | green.500 |
| `sideMenu.activeItemText` | mist.900 | 現在地の項目の文字 | white |
| `sideMenu.activeItemIcon` | mist.900 | 現在地の項目のアイコン | white |
| `sideMenu.inactiveItemText` | mist.800 | 通常項目の文字 | gray.700 |
| `sideMenu.inactiveItemIcon` | mist.800 | 通常項目のアイコン | gray.500 |
| `sideMenu.itemBgHover` | mist.75 | 項目のホバー | green.50 |

### 6.7 フォーカスリング（borders）

| トークン | 参照先（新） | 用途 | 変更前 |
|---------|-------------|------|-------|
| `borders.focusRing` | 2px solid accent.500 | フォーカス表示（2px 以上） | 2px solid green.500 |

### 6.8 部品系（button / slider / toggle / chip / dialog）

| トークン | 参照先（新） | 変更前 |
|---------|-------------|-------|
| `button.primaryBg` / `primaryBgHover` | accent.500 / accent.600 | green.500 / green.600 |
| `button.secondaryBg` / `secondaryBgHover` / `secondaryText` | mist.0 / white / mist.800 | white / gray.50 / gray.700 |
| `button.subtleBg` / `subtleBgHover` / `subtleText` | mist.50 / mist.75 / mist.800 | gray.100 / gray.200 / gray.700 |
| `button.ghostText` / `ghostTextHover` | mist.600 / mist.800 | gray.600 / gray.700 |
| `slider.track` / `fill` / `valueText` | mist.200 / accent.500 / accent.500 | gray.200 / green.500 / green.500 |
| `toggle.checkedBg` / `switchTrack` / `switchTrackOn` | accent.500 / mist.200 / accent.500 | green.500 / gray.200 / green.500 |
| `chip.labelBg` / `labelText` / `outlineBorder` | mist.75 / mist.600 / mist.300 | gray.100 / gray.600 / gray.300 |
| `dialog.bg` | mist.0 | paper |

ボタンのレシピ（`src/styles/recipes/button.ts`）からは全バリアントの `boxShadow: 'sm'` を外し、outline の枠を `border.paper` にした。

### 6.9 削除した base トークン

`colors.canvas` / `colors.paper` / `colors.paperBorder` は参照が無くなったため削除した（後方互換は残さない方針）。`lightGreen.*` はセッション画面がまだ使っているため残している。

### 6.10 共通のホバー・選択表現

`src/styles/interaction.ts` に置いた。シナリオ一覧・詳細・SectionToc・FilterPanel が共有する。

| export | 内容 |
|--------|------|
| `underlineLabel` | 親（`group` クラス）のホバーでラベルに下線。下線は常に引き、色だけ transparent → `border.underline` |
| `underlineLabelOnDark` | 濃い地の上のラベル。下線色は `border.underlineOnDark` |
| `hatchSelected` | 選択中の項目に `::before` で斜線を重ねる（`border.hatch`）。ホバーでは使わない |

## 7. 画面ごとの反映内容

### シナリオ一覧

- カード（`ScenarioCard` / 比較用の `ScenarioCardAlt`）: 影と `translateY` の浮き上がりを外し、`bg.card` ＋ 1px `border.paper`。ホバーは面が `bg.cardHover`、境界線が `border.paperStrong`、サムネイルが `brightness(1.04)`、タイトルに下線。`_focusWithin` で境界線を `border.primary`。
- 一覧ペイン（`ScenarioListPanel`）: モックの `.panel`（`bg.panel` ＋ 白の内側ヘアライン、影なし）。件数は `bg.muted` のバッジ。
- フィルター（`ScenarioFilters` / `FilterPanel`）: フィルター全体を面（`.surface`）に。チップは浮き上がりをやめ、未選択は `bg.card` ＋ `border.paper`、選択中は `primary.default`（深緑）。スライダーも深緑。
- **詳細を開いている間の絞り込み導線**（新規 `ScenarioCompactPane`）: 2ペイン時の左ペインをコンパクトな行一覧に切り替える。
  - 「← 一覧に戻る」（検索条件つきの一覧へ）、見出し＋件数、「絞り込み」ボタン（適用中の条件数バッジ）
  - 適用中の条件チップ（「条件「X」を外す」で即確定。外した後は隣のチップか絞り込みボタンへフォーカス）
  - 検索欄、選択中の行は `aria-current="page"` ＋ 斜線、見える位置まで自動スクロール
  - 「絞り込み」で左ペインに重ねて開く絞り込みパネル（Ark Dialog・非モーダル。中身は既存 FilterPanel。Escape／閉じるで未確定の変更を破棄してトリガーへフォーカスを戻す）
  - 2ペインの列は `minmax(320px, 380px) minmax(0, 1fr)`（左はコンパクト、右は詳細）
  - 詳細表示中に条件を変えると、URL の `returnTo` を最新の一覧 URL に置き換える（詳細の「一覧に戻る」がこれを使う）

### シナリオ詳細

- 主カード・各セクションカード: 影を外し `bg.card` ＋ 1px `border.paper`。見出しと概要の間に `<hr>`。
- ヘッダーの「お気に入り」「セッションを作成」、配布ページリンク、各セクションの CTA: 専用スタイルを作らず共通 `Button` のバリアント（solid＋primary／subtle＋secondary）で表示。ラベルにホバー下線。
- 目次（`SectionToc`）: 行デザインに変更。ホバーは `bg.hover` ＋ 下線、現在位置は `bg.card` ＋ `border.paper` ＋ 斜線。
- セッション名・動画タイトル・ユーザー名・レビューの操作など、クリックできるテキストはすべてホバー下線。
- 使われていなかった旧スタイル（`firstView_*` / `scenarioInfo_*` / `horizontalScroll*` / `reviewFilter*` など 40件超）を削除。

### 共通（背景・SideMenu・本文色）

- ページ背景 `bg.page`、本文色 `text.*`、ダイアログの面を mist に変更（全画面に反映）。
- SideMenu: 面は `sideMenu.bg`、現在地は `bg.muted` 地に濃い文字、ブランドタイルとログインボタンは深緑。
- 主ボタン・スライダー・スイッチ・フォーカスリングは全画面で深緑。ボタンは全画面で影なし。

### PC の共通レイアウト（lg 以上。モバイルは BottomNav／SpeedDialFAB のまま）

- 画面の四辺に余白（spacing 6）。SideMenu・ヘッダー・メイン領域をその内側に置く。
- **SideMenu**: 68px のアイコン列（項目・ブランドタイルは 44px の正方形）（上にブランドタイル、下端に「シナリオを登録」「サービスについて」）。
  - マウスを乗せると 150ms 待ってから 240px に広がり、ラベルが見える。離すと 200ms 待って閉じる。展開は 200ms（OS の低モーション設定でも止めない）。
  - 広がったパネルはメイン領域の上に**重なる**。外枠は 68px 固定なので、メインの位置・幅は変わらない（実画面で、展開の前後ともメインの位置・幅が変わらないことを確認）。
  - キーボードでメニュー内にフォーカスが入ると（`:has(:focus-visible)`）遅延なしで広がる。マウスでクリックした後にフォーカスが残っても開きっぱなしにならない。
  - ラベルは閉じた状態でも DOM に残り（隠しているだけ）、各リンクのアクセシブル名は常にラベル。
  - 広がったパネルだけ影を付ける（本当に浮いているため。影なし原則の例外）。開閉トグルとピン留めは無い（旧トグルと `sidebar.*` トークンは削除）。
- **ヘッダー**（新規 `DesktopHeader`）: 左に「シナプレ管理くん ＋ 現在のセクション名」、右上にアバター（Ark UI Menu：マイページ・ログアウト）。未ログイン時は「ログイン」ボタン。
- メイン領域の高さは `sizes.desktopContentHeight`（画面高 − 余白 − ヘッダー − 間隔）。

### TRPG システムの色（DB 管理）

- `scenario_systems.color`（OKLCH、マイグレーション `0023`）に、システムごとの基準色（同一トーンの 500 段・色相だけ変える）を保存する。新しいシステムは灰色の既定値。
- 表示側は `src/lib/systemColor.ts` で明度を振って、ごく淡い地（L 0.94）と濃い文字（L 0.45）を導出し、CSS 変数 `--system-tint` / `--system-text` で渡す（タグ色と同じ方式）。スタイルは `src/styles/systemColor.ts`。
- 使う場所: カードの画像の無いサムネイル（地のみ。白の斜線は廃止）とシステム名ラベル、詳細を開いているときの行サムネイル、詳細の表紙。
- カードの最小幅は 320px。

## 7.1 実画面とモックの差分（2026-11-24 確認）

dev サーバー（1920x1080）で確認した。色は計算後の値がトークン（`bg.page` / `bg.card` / `border.paper` / `primary.default`）と一致し、カード・ボタンの影は `none` だった。

| 項目 | モック | 実装 | 扱い |
|------|-------|------|------|
| 一覧のレイアウト | 左に絞り込みの縦パネル、右にカード一覧 | 同じ（左 360px の絞り込みパネル＋右の一覧パネル）。一覧の幅が 1072px 未満ではパネルを隠し、見出し行の「絞り込み」ボタンからシートで開く | 反映 |
| SideMenu | 88px のアイコンレール | 68px のアイコン列（項目 44px）。ホバー／キーボードフォーカスで 240px に重ねて展開（Edge の縦タブ風） | 反映（下記「PC の共通レイアウト」） |
| ログインユーザー | 画面右上のアバター | 画面右上のアバター（ユーザーメニュー）／未ログイン時は「ログイン」 | 反映 |
| ヘッダーの「シナリオを登録」 | ヘッダー右上 | SideMenu 下端（ログイン時のみ） | 二重表示を避けて SideMenu に残した |
| カテゴリ（すべて／お気に入り等）・表示切替 | あり | 機能が無いため無し | 対象外 |
| 絞り込みパネルの中身 | カテゴリ行・条件カード（スライダー）・システムのチェックボックス | 条件カード（スライダー）・システム／タグのチェックボックス（FilterPanel の `panel` バリアント）。操作した時点で即時反映、キーワードは Enter で確定 | カテゴリ行と件数バッジは機能・データが無いため無し |
| 適用ボタンの文言（詳細表示中の絞り込みパネル） | 「N件を表示」 | 未確定の変更がある間は「この条件で表示」 | 件数が確定しないため |
| 詳細の主要情報カード4枚・次回開催カード | あり | 無し | 新設しない |
| 関連セッション | 日付タイル＋状態バッジのカード | 行リスト（見た目と下線だけ合わせた） | 構造変更を避けた |
| 2ペイン時の目次 | 右端に目次 | 2ペイン時は無し（単独ページのみ） | 既存を維持 |
| 1072px 未満で詳細表示中 | （想定なし） | 左ペインが隠れ、絞り込み導線は詳細の「一覧に戻る」のみ | 今後の検討事項 |

## 8. 既知の影響と今後

- **primary の塗りが全画面で深緑になる。** シナリオ以外のボタンも同じ色に変わる。他画面で文言や色のコントラストに問題がないか確認が必要である。
- **他画面のカードの影はまだ残っている。** `shadows.card.default` と `hover`（greenShadowSoft）は semantic に定義されたままである。他画面のカードは影を持つ。影なしの原則との不整合になるため、他画面を移行するときに card 系の影トークンを外す。
- **primary の影は明るい緑のまま。** `shadows.button.primary` は greenShadow（green.500 基準）を参照し、セッション画面・BottomNav・GlobalHeader・SpeedDialFAB が使っている。他画面の移行時に外す。
- **2ペインになる画面幅が変わった。** 判定はコンテナ幅 1072px のままだが、余白と SideMenu の列の分（140px）だけ、画面幅 1212px 以上で 2ペインになる。
- **他画面への展開手順（目安）**: (1) 画面の背景を `bg.page`、カードを `bg.card` と `border.paper` に置き換える。(2) 影（`shadows.card.*`）と `translate` 系のホバーを外す。(3) ホバーは背景色と下線だけにする。(4) 選択中の表示は `primary` と斜線に揃える。(5) `pnpm prepare` の後、Storybook でハードリロードして確認する。

## 9. 参照

- モック（一覧）: `docs/redegins/green-tone/mock/scenario-list.mock.html`
- モック（詳細）: `docs/redegins/green-tone/mock/scenario-detail.mock.html`
- 調整値と生成ロジック: `src/styles/tokens/tone.ts`
- mist / accent の生成先: `src/styles/tokens/colorValues.ts`
- semantic トークン: `src/styles/semanticTokens.ts`
- 既存のデザイン方針: `docs/redegins/design-direction.md`
- 元のモックは Claude のデザインキャンバス（Artifact）上にもある。
