# OpenPencilの並列作業と親の統合

親が分割・受領・統合・最終検証を担当し、子は各専用コピーで候補を作る。
スキルの正式手順は [.claude/skills/openpencil-components/references/parallel-work.md](../../../.claude/skills/openpencil-components/references/parallel-work.md)。

## 実行手順

```powershell
# 親：重複しない部品を割り当てる
pnpm design:workspace create ui-update button --components=Button
pnpm design:workspace create ui-update select --components=Select

# 子：各自のcandidate.fig・割当sources・report.md・validationのみ編集して提出
pnpm design:workspace submit ui-update button
pnpm design:workspace submit ui-update select

# 親：全提出を待ち、内容をレビューしてから統合
pnpm design:workspace verify ui-update button select
pnpm design:workspace integrate ui-update button select --script=integrate.mjs
```

作業場所は `tools/openpencil/runtime/workspaces/<run>/workers/<worker>/`。
候補.fig、入力契約、元.fig、固定フォント、割当ソースを別コピーにする。完全なアプリcheckoutではないため、React全体を実行する子には別checkoutと固有ポートも親が準備する。

子は共通のmatrix・sync・capture・library・元src・ライブ正本文書を更新しない。
提出時に候補・担当ソース・報告・検証証拠のハッシュを固定する。
親の受領検査は、古い正本、入力コピーの変更、提出後の改変、証拠の追加・削除、担当部品や変更ソースの競合を拒否する。
ハッシュの一致だけでは.fig内部の変更範囲・画像一致・設計の採用は保証されない。親が実データと差分を確認する。

親は `<run>/parent/integrate.mjs` に `integrate({root, plans})` をexportする。
検査済みの部品・公開プロパティ・ソース差分だけを一つの候補へ反映し、参照と変数を解決する。各子の.fig全体を順番に上書きする方式は使わない。
正式な部品更新では、必要な共通生成・画像比較・関連テストもこの関数内で順に実行し、完了までawaitする。
調査・試験の候補は正本や採用状態へ反映しない。

`integrate` は再受領検査から統合スクリプト終了までリポジトリ共通の `integration.lock` を保持する。別プロセスの親も拒否し、通常の例外ではロックを解除する。異常終了時の残存ロックは親がPIDと処理停止を確認して復旧する。
既存の生成コマンドを直接実行するとロックを経由しないため、並列運用中の共通更新は親の統合スクリプトにまとめる。同じOSユーザーの任意の書込を禁止するサンドボックスではない。

## 2026-10-29の実証

実際の子エージェント2体がそれぞれのコピーを編集し、親が `parent-merge-verified` ラウンドで全提出を受領した。

| 担当 | 子の変更 | 親の確認 |
| --- | --- | --- |
| Button | Examplesの公開Labelを「並列テスト：保存」へ変更 | INSTANCE参照・TEXTバインド・担当外ノード・変数を確認。子の幅不足を検出 |
| Select | Examplesの公開Valueを「並列テスト：選択」へ変更 | INSTANCE参照・TEXTバインド・320×44・担当外ノード・変数を確認 |

親は公開プロパティだけを別の親候補へ反映した。Buttonは文字幅112px＋既存左右padding40pxが必要なのに87pxのままだったため、子の未達を記録し、親の試験候補だけを152pxへ補正した。これはライブラリ全体の自動レイアウト修正ではない。
保存・再読込後、両方の文字・部品参照・幅を維持し、CanvasKitの画像でも文字欠けがないことを確認した。

| 証拠 | SHA-256 |
| --- | --- |
| 子Button候補 | `ba314e9a3bae43335ffbd585486568173e95f86c108d6e18ed20b1b51847bc87` |
| 子Select候補 | `3f8bea5bbd7c75012bfc300a1c1ec4e84fd9a31c3c1a54c036b891ac358d1791` |
| 親の試験統合.fig | `c12de6c96e490e18902ab43b0a7b9e6392f881f034549d395e5c38f059ecd335` |
| 変更しなかった正本.fig | `d6ace0e630b2cb26a6798f7849d629afb5d08f1180f892061853655c0c9e81a8` |

詳細な候補・報告・PNG・親の統合スクリプト・verification.jsonは、Git対象外の `tools/openpencil/runtime/workspaces/parent-merge-verified/` にある。
今回の試験は文字プロパティの統合であり、任意の.figを自動マージする機能ではない。Storybookとの新しい画像比較・Ark UI操作・正式ライブラリへの採用は行っていない。

`workspaces.test.mjs` の8件は、別コピーでの同時編集、同一IDの同時作成、二重提出、古い正本、改変、担当競合、検証証拠の追加・削除、別プロセスでのロック競合、例外後の解除を検証する。
独立レビューで見つかった「検証証拠が提出後に変わっても検出できない」問題は、validation全ファイルの一覧とハッシュを提出・受領検査へ追加して修正した。修正後の再レビューでも解消を確認した。

最終確認は `pnpm design:test` 21件、`pnpm design:check`、`pnpm design:library:check` 326件、AGENTS同期検査、ソース／生成済みスキルのquick_validateがすべて成功した。今回の運用変更では共通契約や正式ライブラリを再生成していない。
