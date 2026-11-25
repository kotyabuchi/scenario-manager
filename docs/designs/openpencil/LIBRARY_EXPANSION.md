# ButtonのHUG修正とIconButton・Badge追加

実施日: 2026-10-29〜30。固定版OpenPencil core 0.16.0、Node 24.12.0。

## 変更

Buttonの公開Label変更後に外側だけが古い幅を保持する原因は、保存されたINSTANCEのderivedLayoutだった。固定版SHA検査後の互換処理で、プロパティ適用時にHUG祖先の派生キャッシュを無効化する。寸法やpaddingを固定値へ書き換えず、通常の固定フォントprepare/exportで再計算する。

| 部品 | バリアント | 公開プロパティと実装の対応 |
| --- | --- | --- |
| Button | 144 | 既存variant/status/size/state、Label→children、LoadingText→loadingText |
| Select | 15 | 既存variant/state、Valueは表示文字。Reactのvalueは項目ID配列 |
| SelectMenu | 3 | SelectのPortalの静的な見本 |
| IconButton | 144 | variant/status/size/state。実装は既存buttonレシピとIconButton |
| Badge | 10 | variant 5種×showDot有無。Label→children、showDotはReactではboolean |

直接描画では別文書の同一ノードIDに残るベクターキャッシュが、Spinnerを前のHeartとして描く不具合も検出した。nativeの保存・直接描画では公式invalidateVectorPathを使い、pictureだけでなく形状キャッシュも破棄する。同じIDの四角→三角→四角を同一rendererで描く回帰テストを追加した。

BadgeはPandaのparseFileが解析したPill/pillDotのcvaを使い、Badgeのtone対応・JSXの固定Props・既定値をASTから投影する。Pillのスタイルを別定義せず、Pill本体とstylesも契約入力へ含める。ライブラリの初期部品は契約のdefaultVariantsから選ぶ。
取り込みで失われるBadgeのdot左右marginは、DOM実測からHUG wrapperのpaddingへ変換する。dot・文字・背景はそれぞれ実装のトークンへバインドする。

## 並列作業と統合

`library-expansion` ラウンドで、親が専用コピーを3件作成した。子は担当候補・検証コード・報告だけを編集し、共通のソース・契約・ライブラリは更新していない。

| 担当 | 提出候補SHA-256 |
| --- | --- |
| Button | `11722991aabbc634369141e18420c27fc73e8329daf2d064202df579a4da918c` |
| IconButton | `e5cfcb57c34e3abd2d6e49e9fa557ffb2fb016c05e67e937eff7a8c430a9301c` |
| Badge | `4fe29a9f58cc12f9949e77a14493dfeb2a3f8f205484642a151118338046b56d` |

親は全提出のハッシュと担当範囲を検査し、integration.lock内で変換コードと部品設定を統合した。候補.figを順に上書きせず、正本の実装・契約から最終ライブラリを再生成する。
全件採取は親のロック内で独立プロセス2件まで実行する。Buttonの部分一致にIconButtonが含まれる問題を見つけたため、各プロセスの部品一覧を担当1件へ限定した。名前が重なる2部品を専用コピーで各1件採取し、2件だけを統合して正本indexが変わらない統合テストも追加した。CanvasKit・Chromium・出力先は別で、全プロセス成功・同一契約・全期待キーの一意性を確認してから親がindexを公開する。

## 最終検証

状態: 正式ライブラリを再生成し、以下の検証を完了。各記録はlibrary/manifest.jsonに保存する。

| 検証 | 結果 |
| --- | --- |
| 保存レイヤーの画像比較 | 632/632成功。最大差分0.4068%、既存上限0.5%を維持 |
| 保存したライブラリのインスタンス比較・文字変更 | 640件成功。再利用画像632件、Examples 5件、文字変更3組（合計12サイクル）。最大差分0.4068% |
| 実装の操作・表示 | 44件成功。PC・スマホのButton/Select/IconButton操作とBadgeのProps表示更新 |
| 契約・変換・互換処理・作業コピーのテスト | 26件成功。別途、実Storybookを使う並列採取・コピー分離の統合テスト1件も成功 |
| CanvasKit直接描画 | 428/632が同じ閾値内。最大差分12.8%。保存レイヤー比較とは区別し、全件一致とは扱わない |

最終契約SHA-256: `6dd18702c17ad9bb1deb041b5e14cc3b498ae735a23074d0c82b188c73bcd27e`。
正式.fig SHA-256: `5f66809a3209e65002a71fdac9f66c5984a77b5e1f3236c02dd51255d0c7cd10`。

[実INSTANCEから作ったプレビュー](library/preview.png)も出力した。元の.figや採用状態はプレビュー作成で変更していない。

検証ページを追加して再保存するとノードIDが再採番されるため、保存後の部品参照は保存前のID固定で判定せず、読み直したINSTANCEのmainComponent・部品セット・バリアント名から再解決する。公開値に加え、実際のTEXTも照合する。

Buttonの回帰では、短→長→短、outline、loadingの文字、保存・再読込、Select固定240px維持を確認する。外側寸法は再読込直後に保存前と一致させ、子の派生レイアウトは通常prepare後に内容幅と照合する。
Badgeはdotあり／なしの両方で短→長→短、保存後の公開値・幅・部品参照・dot有無を検証する。

再利用検証では、同じ寸法への不要なresizeがSVGのy=2.5等を整数へ丸め、IconButtonの位置を変える問題も検出した。バリアント切替で既に正しい寸法ならresizeせず、小数座標を保持する。Examples側でも同寸法resizeを避け、保存済みのExamples 5件を元の既定状態PNGと照合する。親幅に追従するSelectの見本は設定済みmobile採取と同じ幅を使い、SelectMenuは実装の自然な幅を保持する。画像自体をリサイズして照合しない。全件インスタンス画像比較で再発を検出する。

日本語のPropsはStorybookのURL引数では除外されるため、操作テストでは公式updateStoryArgsイベントで渡し、実際のReact表示更新を待って照合する。DOMの文字を直接書き換えて成功扱いしない。
操作検証専用コードはライブラリmanifestのbehaviorSourceSha256・behaviorAdditionsSourceSha256で固定する。描画入力の契約と分け、操作テストの修正だけで既存の画像入力まで古い扱いにしない。

独立レビューで見つかったBadgeの既定値固定は修正し、契約のdefaultVariantsへ統一した。派生前の中間フレーム寸法と描画後の寸法を混同した検査も見直した。検証の基準画像・承認状態・比較閾値は変更していない。

## 検証の範囲

- HUG互換修正はプロジェクトのnative／CLIファイルモードに適用。デスクトップへ送るリモートeval/MCPは未補正。
- Button INSTANCEへ直接指定したFIXEDサイズモードが、保存後にHUGへ戻る別の制限は修正対象外。既存HUG Buttonと既存FIXED Selectを検証する。
- IconButtonは既存StoryのHeartとloading時のSpinnerを見本にする。任意アイコンのINSTANCE_SWAPは未検証で、公開プロパティを推測追加していない。
- web-parityは保存したレイヤーをChromiumで描く比較。CanvasKit直接描画は別の診断として記録し、両方を全件一致とは扱わない。
- 別文書への自動更新伝播と実デスクトップの今回の再操作は未検証。同一文書のINSTANCEと文書全体のコピーを編集経路とする。
- 既存UIを取り込んだ部品ライブラリであり、ユーザーが新しい画面デザインを採用したという記録ではない。

正式出力は [scenario-manager-ui.fig](library/scenario-manager-ui.fig) と [manifest.json](library/manifest.json)。詳細な採取はcaptures/index.jsonが示す各パス、親の統合ログはGit対象外の `tools/openpencil/runtime/workspaces/library-expansion/parent/` に保存する。
