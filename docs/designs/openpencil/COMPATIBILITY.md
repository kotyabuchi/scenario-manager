# 固定版OpenPencilのプロジェクト互換修正

実施日: 2026-10-29。追記: 2026-10-31（Badge文字位置）。対象は固定版OpenPencil core 0.16.0、Node 24.12.0。

## Badgeの保存字形とデスクトップ表示

`0:1093`はerror・dotありBadgeのLabelフレームで、文字は子の`0:1094`にある。デスクトップでDraftが上寄りになることを再現した。プロジェクトの固定フォントによる直接描画と、フォントを解決できない実アプリの表示を、同じ表示経路だと扱ってはいけない。

Nodeで上流`core/dist/text/opentype.js`の`import * as OpenTypeSync from 'opentype.js'`を読み込むと、CommonJS側にあるparseが名前付きexportとして公開されず、解析が例外を捕捉してnullを返していた。その結果、保存後の文字に字形がなく、開く環境のフォント解決に表示位置を依存させていた。compat.mjsはこのimportだけをdefaultへ補正する。元のNoto Sans JP・寸法・位置・トークンは維持し、静的フォントへの置き換えや文字のアウトライン部品化は行わない。文字は引き続き公開Labelで編集できるTEXTで、保存字形はその表示情報である。

対象ファイルSHA256は`5302c84fa5bc38818e3ea1e3fc5bd1ea47cf9197f0ad32603251f5c520c8b4ad`。版・SHA不一致は停止する。依存パッケージのファイルは変更しない。適用範囲はNodeのプロジェクト入口であり、デスクトップのフォント一覧・MCP接続自体を修正したものではない。

回帰検証は、実フォントからDの字形を解析できること、TEXTを.fig保存・再読込して5字形と描画命令・基準線を保持することを検査する。ライブラリ生成でもBadge全バリアントの保存字形と基準線を必須とする。実アプリで修正前後のコピーを開き、上ずれが解消することも確認した。今回の詳細は[BADGE_ALIGNMENT.md](./BADGE_ALIGNMENT.md)に記録する。

## 修正内容と適用範囲

上流のFigmaAPI `componentProperties` getterは、VARIANTにも代入値または部品セットの既定値を返していた。
バリアントをoutlineへ切り替えるとmainComponentと保存実値はoutlineになるが、getterは既定のsolidを返す場合があった。

`tools/openpencil/compat.mjs` がモジュール読み込み時にこのgetterを補正する。
VARIANTは公式 `instanceMainComponent` で入れ子を含む参照先COMPONENTを解決し、親COMPONENT_SETから公式 `variantValues` で取得する。TEXT・BOOLEAN等の代入値・型・メタデータの処理は保持する。
実データやプロパティ代入値、既定値を書き換えて報告値へ合わせる修正ではない。

| 経路 | 適用 |
| --- | --- |
| `tools/openpencil/native.mjs` を先に読み込むヘルパー経路 | 適用。windows-runtime → compatをcoreの前に読み込む |
| `pnpm design:cli eval <figパス> --code ... --json` のファイルモード | 適用。プロジェクトCLI入口で登録 |
| プロジェクトの部品ライブラリ生成・検証 | 適用。全ケースでVARIANT報告値も検査 |
| `pnpm design:cli eval --document-id ...` のリモート操作 | 対象外。JavaScriptはデスクトップ側で動く |
| デスクトップ本体・MCPの文書API | 対象外。本体側の修正・更新が別途必要 |
| 公式coreの直接import、公式CLIの直接起動 | 対象外。プロジェクトの入口を通す |

互換処理はcoreを初めて読み込む前に登録する。すでに直接importしたcoreへ後から適用されるとは扱わない。

## HUG幅の更新

並列作業試験で、ButtonのLabelを長い日本語へ変えても幅が87pxのまま残る問題を検出した。文字と中間Labelは更新されるが、保存されたINSTANCEのderivedLayoutが古い寸法を返していた。

property-layout.mjsを既存の版・配布物SHA検査の後に適用し、TEXT・BOOLEAN・VARIANT変更時に対象からページまでのHUG祖先の派生キャッシュだけを無効化する。寸法・padding・HUG/FIXEDモードは変更せず、通常の固定フォントprepare/exportに計測を任せる。node_modulesは変更しない。適用経路は上表と同じ。

回帰テストは、短文→長文→短文、outline、loadingのLoadingText、保存・再読込、Selectの固定240px維持を検証する。Badgeでもdot有無の両方で短長ラベルと保存後の幅・参照を確認する。外側寸法は再読込直後にも一致を要求し、子の派生レイアウトは通常prepare後に照合する。

Button INSTANCEに直接FIXEDモードを指定した場合、幅200pxは保持するがサイズモードが保存後HUGへ戻る別の制限がある。今回の修正済み範囲には含めない。デスクトップ本体へのリモートeval/MCPも未補正。

## 固定版の検査

版0.16.0と、対象配布ファイル `core/dist/figma-api/components.js` のSHA256を検査する。
対象ファイルSHA256: `61fb69e00b298c5ce7270781dab94d5220d8e32bc869e602baaaa9dd8f0a9198`。
版違い・ファイル変更・二重補正は停止する。依存パッケージのファイル自体は変更しない。
更新時はガードを削除せず、上流実装と回帰検証を確認して互換処理の更新・廃止を判断する。

互換処理と入口は生成契約の入力ハッシュに含める。ライブラリ生成は新しい契約に対応する全ケースの採取を要求する。
比較閾値・承認状態・採用済み参照画像は変更していない。

## VARIANT報告の回帰検証（追加当時）

コマンド: `pnpm design:test`。既存11件と新規2件の計13件が成功。
新規テストは `tools/openpencil/compat.test.mjs`。独立した再レビューでも新規2件の成功を確認した。

- 修正前にsolid≠outlineの失敗を再現し、修正後に同じ検査が成功。
- 実ライブラリから作ったButtonの部分切替、複数軸の非既定値、既定値への復帰と再切替を確認。
- outline／danger／sm／loading、Selectのminimal／multipleを切替直後・.fig保存後の再読込で確認。
- 日本語TEXT、BOOLEANのtrue／false、Selectの幅、元部品参照を確認。
- 入れ子のINSTANCEから間接参照されるバリアントも、切替後・保存再読込後に正しく報告されることを確認。
- 保存ファイルを別プロセスのプロジェクトCLIで開き、VARIANT報告値を再確認。
- 元ライブラリのハッシュ不変を確認。版違い・ファイル変更・二重適用を拒否する検査も成功。

さらに、過去に不整合を検出した `runtime/skill-tests/with-skill/acceptance.fig` を新しいCLIで読み直し、outline／primary／mdを正しく取得した。
記録は `tools/openpencil/runtime/compatibility/existing-fig-api.json`。過去の受け入れJSONや不合格判定は上書きしていない。

## VARIANT修正時点の再生成結果（後続の部品追加前）

- 全324ケースの保存レイヤー画像比較が成功。最大差分0.3371%、従来の上限0.5%を維持。
- 再生成したライブラリのインスタンス検証326件が成功。画像比較324件すべてで、要求したバリアント値と `componentProperties` の報告値も一致。
- Ark UIの操作18件を再実行し成功。
- `design:library:check` で新しい契約・生成元・記録を検査。各ケースのAPI報告値は `library/manifest.json` の `reportedVariants` に記録。
- 最終契約SHA256: `dc0a1db6b45cb2cb196490ae7b314733ae5b19aefc43ce0bcd07aeb3025811ee`
- 再生成ライブラリ.fig SHA256: `d6ace0e630b2cb26a6798f7849d629afb5d08f1180f892061853655c0c9e81a8`

画像差分と寸法・操作の検証をgetterの検査に置き換えてはいない。
詳細は `library/manifest.json` と [VALIDATION.md](./VALIDATION.md)。web-parityとCanvasKit直接描画は従来どおり別の検証結果として扱う。
