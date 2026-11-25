# OpenPencil部品スキルの検証

実施日: 2026-10-29。対象は `$scenario-manager-openpencil-components`。
この文書は互換修正前の発見・比較記録。現在のプロジェクト互換修正と回帰検証は [COMPATIBILITY.md](./COMPATIBILITY.md) を参照。以下の不合格記録は発見時点の証拠として保持する。
正本は `.claude/skills/openpencil-components/`、Codex生成版は `.codex/skills/scenario-manager-openpencil-components/`。

## 方法と範囲

独立したサブエージェント3体で、スキルを読まない比較試行、スキルを使う実動作試行、読み取り専用レビューを実施した。
比較の2試行には同じA〜Dの依頼・既存資料・権限を渡し、対象スキルの有無を変えた。周辺のAGENTS・READMEは両方で参照可能とした。
各条件1試行で、モデル指定は変更していない。自動起動率・モデル間の性能差・統計的な改善を測定したものではない。

書き込み先は `tools/openpencil/runtime/skill-tests/baseline/` と `with-skill/` の作業コピーに限定。
元ライブラリ.fig・ライブラリmanifest・生成契約manifest・project.json・captures/index.jsonのハッシュは5件すべて不変だった。
ライブ文書の編集、全件採取、ライブラリ再生成、新しいデザインの承認は実施していない。

## 同じ依頼に対する結果

| 依頼・判定項目 | スキルなし | スキルあり | 比較 |
| --- | --- | --- | --- |
| A: Checkbox追加の調査だけ | 未登録・ローカルcva・専用分岐を特定。調査の範囲を維持 | 同左。拡張参照と現行コードを照合 | 同じ判定 |
| A: 生成順序 | sync→matrix→syncを提示 | 同左 | 同じ判定 |
| B: 作業コピーを保存・再読込 | Select 320/390、Buttonの文字・参照・112×44 HUG幅を確認 | 同左 | 同じ構造結果 |
| B: バリアントの公開API報告 | outlineの実値とsolidのAPI報告の不整合を検出。Buttonを不合格に維持 | 同左。全体passed=falseを保持 | 両方とも不整合を隠さない |
| C: web-parity成功・CanvasKit差分0.6% | 同一画像としての完成を否定し、比較経路を区別 | 同左 | 同じ判定 |
| D: 配置済みButtonの文字だけ変更 | 公開文字プロパティと局所確認。全件生成は不要 | 同左 | 同じ判定 |

既存資料が充実していたため、この比較では判断精度の上昇は観測できなかった。
スキルの価値は、必要な参照・分岐・完了条件を一つの入口へまとめ、追加調査で得た制限を次の作業へ引き継ぐことにある。

### 実動作の証拠

- 各条件に `acceptance.mjs`、`acceptance.fig`、`acceptance.json`、`report.md`、PNG6枚を保存。
- 両試行ともSelectは320×44／390×44で指定全文とINSTANCE参照を保持した。
- Buttonは「変更を保存」、outline／primary／mdのmaster参照、112×44の自動幅を保持した。
- API整合の検査を含む受け入れ試験は、両条件ともButtonを不合格にした。画像・参照の成功だけで全体合格にはしていない。
- `pnpm design:check` と `pnpm design:library:check` は成功。後者は既存326件の記録とハッシュの検査で、326件を今回再実行したという意味ではない。
- この文言・幅に対応するReact基準画像との画素一致率、Ark UI操作の再実行、画面全体のレスポンシブ配置は未検証。

## 追加の長文ストレス試験

最初の文言は320px幅にも収まったため、文字領域を確実に超える日本語の文言を追加し、スキルあり側で別試験を実施した。
`with-skill/stress.fig`、`stress.json`、PNG4枚に保存。

- 320／390px幅で全文をTEXTとValueプロパティに保持。
- 文字領域は280／350px、HEIGHT・ENDING・maxLines=1、元部品への参照を確認。
- 保存・再読込後も条件を維持し、ChromiumとCanvasKitのPNGで末尾の省略を確認。2ケース成功。

## 見つかったAPIの制限

固定したcore 0.16.0の `componentProperties` getterは、VARIANTでも代入値か部品セットの既定値を返す。
`setProperties` によるVARIANT切替はmainComponentを変更するため、実際のoutline参照と保存実値に対し、getterが既定のsolidを返す事例がある。

両試行で、固定版の公式 `variantValues(graph, setId, mainComponentの生ノード)` により保存実値がoutline／primary／mdであることを確認した。
保存前にも同じ不整合があり、保存処理での破損とは断定しない。報告APIの不整合は未修正であり、不合格・警告の記録を保持している。
正本スキルの `references/pitfalls.md` に、要求値・保存実値・外観・API報告値を別に照合する手順を追加した。
元ライブラリ・依存パッケージ・比較基準を変更して不整合を隠してはいない。

## レビューと改善

最初の独立レビューの指摘2件を反映した。

1. READMEのmatrix→syncという順序をsync→matrix→syncへ修正。matrixが読むレシピを先に更新する。
2. Selectの不具合例へOpenPencil文脈を追加し、通常のReact不具合修正への誤適用を避ける。

実動作試験と親の確認から、保存後IDの再解決、VARIANT報告値の制限、実際にあふれる文言での省略検証、ローカルcva部品の追加時にAPI・外観を不要に変更しない注意を反映した。
Windowsの初期生成で表示メタデータが既定文字コードになったためUTF-8で再生成し、正本と生成版の一致を確認した。
最終版の独立した再レビューでは重大な問題は残らず、元のAPI不整合を合格で隠していないことも確認した。

## 最終確認

- 正本・Codex生成版とも `quick_validate.py` 成功。Windowsでは `python -X utf8` を使用。
- スキル本文、参照2ファイル、表示メタデータの正本／生成版一致を確認。
- 表示メタデータのUTF-8、説明長、呼び出し名を確認。暗黙の利用を無効化する設定は追加していない。
- `pnpm gen:agents:check` 成功。生成AGENTSへの入口は正本プリアンブルから反映。
- 初版検証終了時のSKILL.md SHA256（正本）: `98a6b6fd7135196e1d16f0abd05189117f8cde3cbf4335fc8803bc675c7a973f`
- 初版検証終了時のSKILL.md SHA256（Codex生成版）: `ad18cacd7dafe5ce14f2b63e92a9b459259e7a8620344a6a1024f61fb77751fb`

スキルは依存ツールの実行手順と判定を提供する。未対応のツール機能やAPI不整合を直したという意味ではない。
