# 並列作業と親の統合

対象はOpenPencilの部品追加・更新・取り込み修正を複数エージェントで進める場合。
親は共有状態を更新する唯一の担当とし、子は専用コピーで候補を作る。子の提出は承認済みデザインでも完成ライブラリでもない。

## 親が分割する

1. 親が現在の契約・ライブラリを検査する。未反映変更があれば、分割前に親が整合させる。
2. 親はrun ID、worker ID、重複しない部品名、必要なら変更を提案できるsrc内のファイルを割り当てる。同じ部品を複数の子へ同時に割り当てない。
3. 親が次を実行して専用コピーを作り、返されたdirectoryとassignment.jsonを子へ渡す。

```powershell
pnpm design:workspace create ui-update button --components=Button --files=src/components/elements/button/button.tsx,src/components/elements/button/styles.ts
pnpm design:workspace create ui-update select --components=Select --files=src/components/elements/select/select.tsx
```

IDは英小文字始まりの英数字・ハイフン。ファイルはリポジトリ相対の個別パスで指定する。
作業場所は `tools/openpencil/runtime/workspaces/<run>/workers/<worker>/`。

| 内容 | 扱い |
| --- | --- |
| `candidate.fig` | 各子専用の候補。親の正本.figを直接編集しない |
| `sources/src/...` | 親が割り当てたソースの変更提案。正本への適用は親が行う |
| `inputs/` | 契約・トークン・フォント・元.fig・関連入力の読み取り用スナップショット |
| `validation/` | 子の検証用JSON・画像・スクリプト。提出時にファイル一覧とハッシュを固定 |
| `report.md` | 対象部品・公開プロパティ・変数・変更理由・実行検証・未検証事項 |
| `assignment.json` | 担当範囲と書込先。子が変更して担当範囲を広げない |

このコピーは完全なアプリcheckoutではない。子はファイルモードの編集・部品単位の検証を行う。Reactアプリ全体の実行が必要なら、親が別checkout・固有ポート・独立出力を準備する。共有Storybookが子の未統合ソースを表示していると誤認しない。

## 子が作業して提出する

- 子へは具体的な担当部品・変更目的、上記directory、共有状態を更新しない条件を渡す。
- 書き込みは自分のcandidate.fig・sources・report.mdと、そのdirectory内の検証用ファイルに限定する。入力スナップショット、他の子、parent領域、元のsrcは更新しない。
- CLIは `pnpm design:cli eval <自分のcandidate.fig> ...` のようにファイルを明記する。ライブ文書が必要なら自分のコピーを開き、document/page IDを明示する。元の文書を操作しない。
- nativeヘルパーを使う場合は、inputsをrootにした固定フォント・契約を使い、出力先を自分のdirectoryにする。
- 共有のdesign:matrix / sync / capture / library / reference、トークン・共通設定の変更は実行しない。必要な変更はreport.mdへ提案する。
- sourcesは親が指定したファイルだけを提出する。担当外の修正が必要なら、理由を親へ返す。通常のLabel編集を理由にライブラリ全体を作り直さない。
- 検証はコピーに対して実行し、未実行のStorybook画像比較・操作検証を成功と書かない。

作業後、子は `pnpm design:workspace submit <run> <worker>` を実行し、handoff.jsonのパスと報告を親へ返す。
提出時に候補・担当ソース・report・validation全ファイルをハッシュ固定する。verifyは証拠の変更・追加・削除も拒否する。ただし検証内容が正しいかは親が読み、必要な検証を再実行する。
提出後は候補・ソース・report・validationを変更しない。修正が必要なら親が新しいworker IDで作業を再発行する。
担当部品が未指定の場合は候補.figの変更を提出できない。

## 親が一括受領して統合する

1. 全ての子の完了を待つ。待機中に親が共通契約・元.fig・担当ソースを更新しない。
2. `pnpm design:workspace verify <run> <worker1> <worker2> ...` で全提出を一括検査する。
3. 親が候補.figを保存後の実データで読み、部品・トークン・Props・バリアント・差分・検証結果を確認する。verifyはハッシュと担当範囲の検査であり、画像一致や新デザインの採用を保証しない。
4. 親が `.../<run>/parent/integrate.mjs` を用意する。このスクリプトは `export async function integrate({ root, plans })` を実装し、レビューした差分だけを一つの親候補・実装正本へ反映する。plansのchangesは差分のある担当ファイル一覧で、削除・追加も親が判断する。
5. 親は `pnpm design:workspace integrate <run> <worker1> <worker2> --script=integrate.mjs` で統合スクリプトを実行する。再受領検査からスクリプト終了まで、リポジトリ共通のintegration.lockで別の親の統合を拒否する。
6. 全件capture自体も独立プロセス・出力先で並行採取するが、その開始と全件indexの統合は親のロック内で行う。子エージェントが共通captureを実行してよいという意味ではない。
7. 親の統合スクリプト内で、必要なprepare・sync→matrix→sync・check・全件capture・library・library:check・関連テストを順に実行し、完了までawaitする。部分採取や子の成功記録だけで統合完了としない。

子の.figを順番に完成ライブラリへコピーすると、他の子の変更を失う。親は担当外ノード・変数への変更も確認する。helperは.fig内部の編集範囲を自動検査しない。親はコンポーネント・公開プロパティ・対応する実装差分の単位で統合し、参照と変数IDを解決する。現行の生成経路にない部品は親が共通の変換処理を拡張する。自動的な.fig全体のマージは行わない。
テスト・調査だけの依頼では、親候補と統合記録までとし、正本や採用状態へ反映しない。

## 競合・失敗

- 正本のベースハッシュが変わった、提出後に成果物が変わった、同じ部品またはソース変更が重なった場合は統合を止める。基準を更新して古い提出を通さず、親が再分割・再作業を指示する。
- 統合途中の失敗では完了と報告しない。親が反映済みの差分と未完の検証を記録して復旧する。候補を無条件で再適用しない。
- ロックは勝手に奪わない。異常終了で残った場合は記録のPIDと作業状態を親が確認し、その処理が終了したことを確かめてから対象ロックだけを除去する。
- 既存コマンドの直接実行はロックを取得しない。並列運用中の共通更新は必ず親の統合スクリプト内で行う。これはエージェントの協調運用であり、同じOSユーザーによる任意の書き込みを禁止するサンドボックスではない。

完了報告には担当一覧、受領した候補のハッシュ、統合対象、親で再実行した検証、競合・未対応、最終出力を含める。
