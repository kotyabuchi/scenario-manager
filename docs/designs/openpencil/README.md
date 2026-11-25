# OpenPencilによるデザイン・実装の照合

AIが画像を毎回解釈し直す範囲を減らすため、Pandaの実効設定・Storybook・ネイティブ部品・比較条件を固定する。
編集入口は `library/scenario-manager-ui.fig`。検証は [VALIDATION.md](./VALIDATION.md)、部品ID・プロパティ・ハッシュは `library/manifest.json` にある。

## 部品の追加・更新用スキル

既存UI部品のライブラリへの追加・更新・取り込み不具合の修正には `$scenario-manager-openpencil-components` を使う。
正本は `.claude/skills/openpencil-components/`、Codex用の生成先は `.codex/skills/scenario-manager-openpencil-components/`。
生成済みスキルを直接編集せず、正本を修正し `scripts/export-codex-skills.ps1` で生成する。既存インスタンスの文字編集・配置だけなら、追加用の全件再生成を始めない。
現在のセッションにスキルが表示されない場合も、生成先のSKILL.mdを明示して利用できる。
独立テスト・レビューの発見時点の記録は [SKILL_VALIDATION.md](./SKILL_VALIDATION.md)。その後のVARIANT報告APIのプロジェクト互換修正と検証は [COMPATIBILITY.md](./COMPATIBILITY.md) を参照する。

複数エージェントで作業する場合は、親が `pnpm design:workspace create` で各コピーを準備する。子は候補を提出し、親だけが全件検査・ロック内統合・共通生成を行う。手順と実証結果は [PARALLEL_WORK.md](./PARALLEL_WORK.md)。

## 正本と再利用

| 対象 | 正本 |
| --- | --- |
| トークン・レシピ | インストール済みPandaが解析した設定 |
| API・動作 | 既存Ark UI＋PandaCSS実装とStorybook |
| デザイン部品 | .figのComponentsページ |
| 編集例 | 同ファイルのExamplesページ。実際のINSTANCEを配置 |
| 採用画面 | ユーザーが採用した.fig・フレームID・PNG・画面幅・承認記録 |

画像の貼り付けではなく、COMPONENT_SET・COMPONENT・INSTANCE・TEXTプロパティ・変数バインドを保存する。

| 部品セット | バリアント | 公開プロパティ |
| --- | --- | --- |
| Button | 144（variant 4 × status 3 × size 3 × state 4） | variant / status / size / state、Label、LoadingText |
| Select | 15（variant 3 × state 5） | variant / state、Value |
| SelectMenu | 3（default / selected / multiple） | state |
| IconButton | 144（variant 4 × status 3 × size 3 × state 4） | variant / status / size / state |
| Badge | 10（variant 5 × showDot 2） | variant / showDot、Label |

stateはホバー・読み込み・選択などの静的な見本。OpenPencil内でArk UIのイベントを実行するものではない。SelectMenuはPortal部分の見本で、React実装では既存Selectの一部として扱う。

1. `pnpm design:check` と `pnpm design:library:check` を実行する。
2. .figをOpenPencilで開き、Examplesのインスタンスを複製するか、Componentsからインスタンスを作る。
3. 同じ文書に画面用ページを追加する。別ファイルが必要なら文書全体をコピーし、部品定義との参照を保つ。
4. 文字はLabel・LoadingText・Valueで、外見は登録済みバリアントで変更する。Button・BadgeのHUG幅は文字変更後に固定フォントでprepare/exportして保存・再読込を確認する。プロジェクトのファイルモードは保存済みHUGキャッシュの無効化を補正する。デスクトップへのリモートeval/MCPは補正対象外。Selectは使用箇所の幅へリサイズできる。
5. AIはmanifestの保存済みID・プロパティ名を使う。detachや描き直しで代用しない。

実アプリへのMCP操作では最初にlist_documentsで文書を確認し、document_id・page_idを明示する。別ページはactivate_document（CLIではdocuments activate）で読み込んでから操作する。eval内でcurrentPageを代入するだけでは未読込ページのchildrenが空になる場合がある。

ローカルカタログは `library/catalog/`。公式CLIのlibraries publishでリビジョンを保存し、publication.jsonに資産キーを記録する。この操作だけではデスクトップの全ての文書に自動登録されない。同一文書のインスタンスと文書コピーを検証済みの編集経路とする。

```powershell
pnpm design:cli documents open docs/designs/openpencil/library/scenario-manager-ui.fig --json
pnpm design:cli libraries list --root docs/designs/openpencil/library/catalog --json
```

Reactのイベント・Portal・キーボード操作は既存部品が担う。OpenPencilの出力コードでArk UI・PandaCSSを置き換えない。

| デザイン上の指定 | Reactでの対応 |
| --- | --- |
| ButtonのLabel / LoadingText | children / loadingText |
| Button・IconButtonのvariant / status / size | 同名の既存Props |
| IconButtonのアイコン | 現在は既存StoryのHeartとloading時のSpinnerを見本にする。任意アイコンの差し替えプロパティは未検証 |
| BadgeのLabel / variant / showDot | children / variant / showDot。デザインのshowDot軸は文字列true/falseで、Reactではbooleanへ変換 |
| SelectのValue | 未選択ならplaceholder。選択時はitemsのlabelから表示される。valueにはラベルでなく選択項目のID配列を渡す |
| Selectのmultiple状態 | multipleとvalueの複数ID。SelectMenuは既存Selectが表示する |
| state | デザイン用の属性。Reactへstate Propを追加しない。disabled / loading / 選択値・CSS疑似状態へ対応させる |

## 環境とフォント

- OpenPencil / CLI / MCP **0.16.0**。専用npm環境はtools/openpencil。復元は `npm ci --prefix tools/openpencil`。
- 公式Windows x64インストーラーSHA256: `1b851ac488ce9be437f8b321cadb87ee169f9a1d11968d8e8be87742c9d4df4b`。
- WindowsのWASMパス2箇所をwindows-runtime.mjsで起動時に補正。VARIANTの公開getterとNodeのOpenType解析器のimportはcompat.mjsで補正。後者は保存字形の欠落によるデスクトップ文字位置のずれを防ぐ。固定版と配布ファイルのハッシュを検査し、依存パッケージ自体は変更しない。Node 24.12.0で検証。詳細は[Badge文字位置](./BADGE_ALIGNMENT.md)。
- VARIANT報告・HUGキャッシュ補正はnativeヘルパーとプロジェクトCLIのファイルモードに適用。デスクトップへのリモートeval／MCP、直接起動した公式CLIは対象外。
- `pnpm design:fonts` でfont.jsonに固定した公式Noto Sans JPとOFLを取得し、SHA256を確認する。
- `pnpm design:fonts:install` で現在のユーザーに同じフォントを登録する。開いていたOpenPencilが旧フォントを保持する場合は文書を保存して再起動する。
- `pnpm design:launch` でデスクトップと認証付きMCPを起動する。MCPポート17600、アクセス範囲はこのリポジトリ。
- Codex登録は `node tools/openpencil/configure.mjs`。既存設定を残し、新しいMCPセッションで反映される。
- デスクトップのMCP検出には `npm install -g @open-pencil/mcp@0.16.0` が必要。
- 認証情報を含むruntime/mcp.jsonはGit管理しない。
- 専用Storybookは `pnpm design:storybook`、16006番。通常の6006番は変更しない。

## 更新・再生成

```powershell
pnpm design:fonts
pnpm design:sync         # matrixが読むレシピを最新にする
pnpm design:matrix       # 対象部品の状態を扱えることを確認してから実行
pnpm design:sync         # 更新したproject.jsonを契約へ反映
pnpm design:check
pnpm design:test
pnpm design:storybook
# 別ターミナル
pnpm design:test:capture # 独立コピーで名前の重なる部品を同時採取。正本indexは変更しない
pnpm design:capture
pnpm design:library
pnpm design:library:check
```

`design:capture --only <captureKeyの一部>` は調査用。部分採取ではライブラリを作れない。
design:captureの全件採取は独立したCanvasKit・Chromium・出力先で2プロセスまで並行実行する。親は全件成功・同一契約・期待キーの不足／重複なしを確認してからcaptures/index.jsonを更新する。各ケースの実ファイルパスはindex内を参照する。
design:libraryは全632ケースの保存レイヤー比較・契約・採取ファイルのハッシュを確認し、保存後の実インスタンス632件、文字プロパティ3件、Examplesの5件、実装の操作・表示44件を検証してから出力する。
design:library:checkは契約・.fig・生成スクリプト・操作検証スクリプトのハッシュと成功記録を確認する。操作の再実行は `pnpm design:behavior`。

- generated/panda.contract.json: 原値・参照・レシピ・部品対応・入力SHA256。
- generated/tokens/: DTCG形式。809件中719件を変換。
- generated/unsupported-tokens.json: 影・複合式・割合など未変換90件。推測で補わない。
- generated/manifest.json: 契約と互換性のハッシュ。
- tools/openpencil/captures/: PNG・HTML・実測寸法/文字ベースライン・.fig・取り込み結果・差分。Git管理外。

色はOKLCH原本を保持し、デザイン用にsRGB値を作る。色域外はsRGBに収める。opacityはPandaの0〜1とOpenPencil変数の0〜100を明示的に変換する。小数名はspacing.0.5 → spacing/0_5と変換し、原名を契約に残す。
生成物を直接修正せず正本・変換処理を直して再生成する。他の部品を使う前に対応・状態・参照トークン・検証を追加する。

## 比較と採用

保存した.figを読み直し、保存レイヤーの形状・位置・変数と文字をChromiumで描く。元HTMLを使った置き換えではない。結果はweb-parity.json。
OpenPencil本体のCanvasKit画像もroundtrip.png/jsonに保存する。ヒンティング・アンチエイリアスの差があるため、CanvasKitの全ケースが同じ閾値を通るとは扱わない。
比較条件はproject.jsonの色差判定0.1・差分画素率0.5%。閾値変更・画像リサイズ・余白追加で合格にしない。

1. 編集後に `pnpm design:reference <figパス> <フレームID> <captureKey> <参照名>` を実行する。
2. .figの固定コピー、ID、Chromiumによる保存レイヤーPNG、CanvasKit診断PNG、ハッシュをreferencesにdraftで保存する。
3. ユーザーが採用した場合だけstatus: approvedと依頼内容をapprovalReasonに記録する。
4. 実装後に契約・採取を更新し、`pnpm design:compare <reference.jsonパス>` で比較する。

未承認参照、寸法不一致、古い採取、互換性変更、.fig/PNG改変は拒否する。基準画像・承認・閾値を検証目的で変更しない。採取した現状は新デザインの承認を意味しない。
references/button-import-validationは修正前の取り込み精度を記録した歴史的なdraft。新しい比較とは描画系が異なるため再利用しない。
契約・画像比較はローカルコマンド。GitHub CIへの自動接続は行っていない。

## 参考資料

調査・検証日: 2026-10-29。固定版のソースと実行結果で確認する。

- [OpenPencil 0.16.0](https://github.com/open-pencil/open-pencil/releases/tag/v0.16.0)
- [コンポーネント](https://openpencil.dev/user-guide/components)
- [CLI](https://openpencil.dev/reference/cli)
- [スクリプト](https://openpencil.dev/programmable/cli/scripting)
- [MCP](https://openpencil.dev/programmable/mcp-server)
- [固定したNoto Sans JPの公式ソース](https://github.com/google/fonts/tree/295d98a7a0c17c68f1341eaeea354e7960ea70d3/ofl/notosansjp)
