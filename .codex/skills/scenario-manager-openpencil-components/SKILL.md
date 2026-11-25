---
name: scenario-manager-openpencil-components
description: scenario-managerの既存UI部品をOpenPencilライブラリへ追加・更新し、Storybookとの表示・再利用性を検証する。「OpenPencilに部品を追加」「OpenPencilとStorybookを同期」「取り込みのズレを修正」で使用。Reactだけの変更、既存インスタンスの文字編集・配置だけ、画面デザイン全般は対象外。
---
<!-- Generated for Codex from .claude/skills/openpencil-components. Edit the source skill and re-run scripts/export-codex-skills.ps1. -->

> Codex adaptation note
>
> - This is a generated Codex-oriented copy of the original skill "openpencil-components".
> - Claude-specific tool names may appear in the text; interpret them with Codex equivalents (for example, task list updates => update_plan, user prompts => direct user questions / equest_user_input when available).
> - Linked/exported skill name: "scenario-manager-openpencil-components".

# OpenPencil部品の追加・更新

既存React部品と対応するネイティブ部品セットを作り、保存後も文字変更・バリアント切り替え・リサイズが機能する状態にする。
このスキルはscenario-manager用。ユーザーが指定した対象・調査のみ／検証のみの範囲を守る。別プロジェクトへ設定を持ち込まない。

## 入口と正本

すべてのパス・コマンドはリポジトリルート基準。

1. `docs/designs/openpencil/README.md`、`project.json`、対象実装・Story・レシピ対応を確認する。
2. `pnpm design:check` で現在の契約を検査する。ライブラリを扱うときは `pnpm design:library:check` も実行する。
3. 検査の失敗が既存の未反映変更か、今回の変更かを分けて記録する。検証だけの依頼では生成物を更新せず、古い状態を成功と報告しない。

実装API・動作はReact/Ark UIとStorybook、トークンはPanda実効設定が正本。生成物・過去の検証件数を仕様にしない。トークン確認は利用可能なPandaCSS MCPを優先し、無ければその旨を伝えてPandaで生成した契約を使う。
`generated/unsupported-tokens.json` の未対応値を推測で変換しない。既存の承認済み参照や比較閾値を合格目的で変更しない。

## 親とサブエージェントの分担

複数エージェントで作業するときは [並列作業と親の統合](references/parallel-work.md) に従う。親が専用コピーと担当範囲を作り、子はコピーだけを編集・提出する。子に共有のmatrix/sync/capture/libraryや正本.figの更新を実行させない。
親は全提出のベース・差分・検証結果を確認してから、統合ロック内で一つの候補へ統合し、共通契約・最終ライブラリ・採用基準への反映を直列で管理する。コピー.figの丸ごと上書きは統合としない。

## 作業の分岐

- **既存部品の更新**: 依頼されたProps・状態と既存の対応を確認し、必要な正本・変換処理だけを修正する。
- **未登録部品の追加**: [拡張箇所](references/extension-points.md) を先に読む。`project.json` の追記だけで対応完了にしない。現在の変換・ライブラリ・操作検証には部品名による分岐がある。
- **取り込みや再利用の不具合**: [既知の失敗と調べ方](references/pitfalls.md) を読み、元PNG・実測値・保存後のレイヤーから原因を切り分ける。
- **環境不足**: READMEの固定版・フォント・接続手順に従う。MCPが見えなければ既存の `pnpm design:cli` を使う。既存文書の未保存変更を失う再起動や、無関係な設定変更を行わない。

## 追加・更新する

### 対応を明示する

- Reactのimport元、Props、Story ID、レシピ／スロット、デザインのバリアント軸・文字プロパティ、トークン参照、対象状態・画面幅を対応付ける。
- 文字・アイコン・背景・枠線・不透明度・余白のうち、何を変数に結び、何を実測値として保持するかを明確にする。同じ色に見えるという理由で別名へ置き換えない。
- 適用順序を含む実効レシピを使う。現在の変換処理にない意味・型は追加実装と検証を行うか、未対応として残す。
- デザインの静的な `state` をReactの新しいPropにしない。SelectのValueは表示文字であり、Reactの `value` は項目IDの配列。Portal部分は既存Selectの一部として対応付ける。

### 正本から生成する

Pandaを変更したときは `pnpm prepare` を実行する。トークン・状態の計算をスキル内で再実装せず、既存の `tools/openpencil/` を使う。

`design:matrix` は生成済みの契約からレシピを読むため、更新順序は次のとおり。

```powershell
pnpm design:sync
# matrix.mjsが対象部品・対象状態を扱えることを確認してから実行
pnpm design:matrix
pnpm design:sync
pnpm design:check
pnpm design:test
```

matrixが対象を扱わない場合は先に拡張するか、理由を記録して明示的なcapturesを設定する。無条件に実行して手動の対象状態を消さない。
変換処理を変更したら、その失敗を検出できる検証と対象部品の既存テストを実行する。

### 保存・再読込して検証する

StorybookのURL・画面幅・フォントは現在のproject/font設定を使う。既に動いている対象サーバーを再利用し、未起動なら `pnpm design:storybook` で起動する。

```powershell
# 任意の絞り込みは調査用。captures/index.jsonが部分採取になることに注意
pnpm design:capture --only <captureKeyの一部>
# 完成判定には設定された全ケースを採取する
pnpm design:capture
pnpm design:library
pnpm design:library:check
```

各処理が成功したことを確認してから次へ進む。失敗したら原因を修正し、影響する処理からやり直す。繰り返して同じ原因が残る場合は未対応部分と証拠を示し、成功扱いしない。

ライブラリを出力する前に、対象に応じて次を実測で確認する。既存スクリプトが未検証の項目は追加する。

- `.fig` 保存・再読込後のCOMPONENT_SET／COMPONENT／INSTANCE、元部品への参照、変数バインド、既定値の整合。
- 初期部品から各バリアントへの切り替え後の表示・参照先の実値・API報告値。プロジェクトのファイルモード／nativeヘルパーにはVARIANT互換修正があり、保存後も一致を検証する。デスクトップへのリモートeval／MCPへは適用されない。経路や値の食い違いは [既知の失敗と調べ方](references/pitfalls.md) で切り分ける。
- 文字プロパティの変更、日本語、HUG幅、固定幅での省略表示。長文は実際に文字領域を超える文言でも試し、全文保持と省略を確認する。
- PC・スマホ幅へのリサイズ、アイコン・文字の位置、無効／読み込み／選択など対象状態。単体部品の画像一致だけで再利用可能と判断しない。
- Ark UI側のキーボード・無効状態・フォーカス・Portalなど、デザインファイルでは実行できない操作。

現在のmanifestとprojectから期待件数を求める。Button・Selectで得た古い成功記録を、新部品の証拠に流用しない。
ライブラリはローカルカタログ。別文書への自動登録・取り込み・更新伝播は、実際にその経路を試すまで検証済みとしない。

## 実アプリで扱う

MCPの `list_documents`、または `pnpm design:cli documents list --json` で対象を確認し、document/page IDを明示する。
ページを切り替えるときは `activate_document` または `documents activate <document-id> --page-id <page-id>` で読み込んでから操作する。
既存文書をコピーした作業ファイルで試し、検証済みの元ライブラリや採用済み参照を手作業で上書きしない。
部品は公開プロパティと登録済みバリアントで操作し、detachや画像への置き換えで代用しない。

## 完了報告

対象部品・追加した軸／状態・Reactとの対応、生成した.figとmanifest、実行した検証の件数と結果、残る未対応を報告する。
保存レイヤーをChromiumで描いたweb-parityと、CanvasKitの直接描画roundtripを区別する。差分をすべてAAと断定せず、寸法・配置・文字・SVGを確認する。
`design:library:check` はハッシュと記録の検査であり、ブラウザー検証の再実行ではない。今回実行していない検証を実行済みと書かない。
現状UIから生成した部品や検証用draftを、承認済みの新デザインと表現しない。

## 適用例

「CheckboxもOpenPencilに追加」なら、既存CheckboxのProps・Story・レシピを調べ、未登録部品の拡張箇所から進める。対応する生成・保存・再利用・操作検証を足してから全ケースを生成する。
「OpenPencilに取り込んだSelectを狭くすると文字がはみ出す」なら、保存後のインスタンスをリサイズし、Valueの親子レイアウト・文字幅・省略設定を調べて修正する。閾値を変えず再検証する。
「配置済みButtonの文字だけ変更」はこの追加・更新ワークフローの対象外。既存の文字プロパティで変更し、ライブラリ全体の再生成を始めない。
