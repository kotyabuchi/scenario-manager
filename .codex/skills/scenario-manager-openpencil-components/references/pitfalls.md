# 既知の失敗と調べ方

元のPNG・HTML・metrics、保存した.figのレイヤーとバインド、保存後のインスタンス画像を同じ状態・画面幅で照合する。
この表をそのまま他部品の補正値にせず、対象の実測値から判断する。

| 症状 | 調べる箇所 |
| --- | --- |
| デスクトップのBadge文字だけ上へずれる | フォント未解決と保存字形の欠落を確認する。NodeでcoreのOpenType解析器がCommonJSのnamed exportを参照すると解析が黙って失敗し、derivedTextGlyphsが空になる。compat.mjsは固定版・SHA検査後にdefault importへ補正する。保存後の字形・基準線を検査し、実デスクトップでも開いて確認する。位置の決め打ちやフォント変更で隠さない。ローカルフォント一覧が空という表示だけで、描画中のフォントを断定しない |
| 公開Label変更後もHUG幅が古い | 固定版の保存済みderivedLayoutが原因。プロジェクトのcompat→property-layoutでHUG祖先のキャッシュを無効化する。既存padding・gap・サイズモードは変更せず、固定フォントのprepare/exportで再計算する。保存直後の外側寸法を検査し、子の派生レイアウトは通常prepare後に照合する。短→長→短、Badgeのdot有無、Selectの固定幅保持を試す。補正対象外のリモートeval/MCPと混同しない |
| 1行のButtonが折り返される | CSS text-box-trim、実測文字幅・ベースライン、ネイティブの行高、HUGラベル。元のCSSの見かけの高さを文字領域にしない |
| CanvasKitだけ前のHeartなど別のアイコンが描かれる | 文書間でノードIDが再利用されるため、picture cacheの破棄だけでは不十分。nativeのsave/renderNativeは公式invalidateVectorPathでVECTOR形状キャッシュも破棄する。元PNG・web-parity・直接描画を見比べ、差を全てAAと断定しない |
| Spinner・矢印が消える／白い四角になる | 採取したSVGとnative VECTOR、viewBox、親の初期fill、アイコンの参照トークン |
| 元部品は一致するがIconButtonの再利用だけ位置がずれる | 同寸法への不要なresizeでも内部SVGの小数座標が丸められる。切替後に既に必要な寸法ならresizeしない。元PNG・保存master・切替後INSTANCEの座標を比較し、ライブラリ側の画像検証で確認する |
| 小さい寸法差・太さの違い | CSS border-box、内側ストローク、枠線を含む余白、小数幅。元PNGをリサイズしない |
| disabledが極端に薄い | Panda 0〜1、デザイン変数0〜100、変数倍率と保存後の値、グループのopacity二重適用 |
| 透明な背景が黒くなる | SVG出力のalpha、display-p3経路。別色で塗って隠さない |
| Badgeのdotと文字が横へずれる | HTML importerがdotの左右marginを落としていないか実測座標と比較する。badge-layoutは実測marginをHUG wrapperへ変換し、dotを解析済みトークンへbindする。Button等の補正値を流用しない |
| Selectのメニューだけ文字が違う | Portalへのフォント適用、固定フォントのハッシュ・ウェイト、合成レイヤーの有無 |
| 複数選択のチェックが縦にずれる | インラインSVGの実座標、親フレームの行高とベースライン。決め打ちの移動量を使わない |
| 単体では合うが、Selectを狭くすると文字がはみ出す | 保存後のValueの中間フレーム・固定文字幅・Fill/HEIGHT・省略。幅を変えた実インスタンスで再確認 |
| 初期部品とプロパティ欄が違う | 先頭バリアントとVARIANTのdefaultValue、保存後のプロパティ定義 |
| 切替後の見た目はoutlineだがAPIがsolidと返す | 下記の固定版APIの制限を確認。実際のmainComponentに保持された値とgetterの値を区別する |
| 別文書で変数が解決しない | 変数IDではなく名前での対応、元部品参照、ライブラリの登録／取り込み経路。カタログ発行だけで更新伝播を断定しない |
| ページのchildrenが空に見える | document/page ID、activateによる遅延読込。空ページと断定する前に実際にページを読み込む |

## 文字変更後の保存字形

Badgeの既定表示の保存字形は生成時に検査する。ただし公開Labelを変更したINSTANCEでは、保存後に文字列・幅・参照が保持されても字形が0になる別制限がある。文字変更テストの合格を、フォント未解決の実アプリで編集後も正しく描ける保証にしない。同じNoto Sans JPを実アプリが読み込めることを確認する。詳細は`docs/designs/openpencil/BADGE_ALIGNMENT.md`。

## 固定版0.16.0のVARIANT互換修正

独立テストで、outlineへ切り替えたButtonが保存前後とも `componentProperties.variant.value` ではsolidと報告される事例を確認した。
上流のFigmaAPI getterは代入値または部品セットのdefaultValueを返し、VARIANT切替後のmainComponentを参照していなかった。現在は `tools/openpencil/compat.mjs` がVARIANTだけを参照先の実値から取得するよう起動時に補正する。TEXT・BOOLEAN等の処理は維持する。

適用されるのは `native.mjs` のヘルパー経路と `pnpm design:cli eval <figパス> ...` などのファイルモード。Nodeのモジュール読み込み前に互換処理を登録するため、公式coreを直接先にimportするスクリプトや、デスクトップ本体へ送るリモートeval／MCPは補正対象ではない。実アプリ側まで修正済みとは報告しない。

依存パッケージ自体は書き換えない。版0.16.0と対象配布ファイルのSHA256が一致しない場合は停止する。依存更新でガードを削除せず、修正内容と保存・再読込テストを再検証する。

1. 保存後のINSTANCEのmainComponentと、その親COMPONENT_SETを特定する。保存でIDが変わる場合は読み直した文書で再解決する。
2. 補正経路では `componentProperties` の報告値が切替直後・保存後とも要求値と一致することを検証する。`pnpm design:test` はこの回帰検証を含む。取得値が一致しない場合は処理経路を確認し、固定版の公式 `variantValues` に保存済みgraph・set ID・mainComponentの生ノードを渡して実値と比較する。部品名から値を推測しない。
3. 要求値・保存実値・外観・API報告値を別に記録する。TEXTのLabel/Valueの代入値は別途照合する。
4. 実データが一致しても、APIの食い違いを隠して「公開プロパティまで完全一致」と報告しない。元の検証で見つかった不合格・警告を残す。代入値や比較基準を書き換えて隠さない。

これは固定版ソースから確認した報告APIの制限であり、保存データの破損や全APIの一般的な仕様とは断定しない。ツール版が変わったら再確認する。

## Storybookの日本語Props

URLのargsでは日本語が除外され、元のDraftなどが表示される場合がある。実StoryのProps更新にはStorybookのupdateStoryArgsイベントを使い、表示が更新されたことを待ってから照合する。DOM文字列を直接変更して検証の代用にしない。behavior-additions.mjsに使用例がある。

## 証拠の扱い

- フォント・API・WASMの扱いはREADMEと固定したツール版に合わせる。記憶から未提供のFigma互換APIを使わず、既存スクリプト／実際のhelp・schema・固定版ソースで確認する。
- `web-parity` は保存レイヤーをChromiumで描く比較、`roundtrip` はCanvasKitの直接描画。片方だけ成功しても両方一致したとは報告しない。
- AA差を疑う場合も先に文字列・フォント・座標・寸法・SVG・不透明度を確認する。許容率や比較対象を変えて通さない。
- 基準画像、承認状態、採用理由はユーザーが採用した内容を守る。採取と部品の生成はデザイン承認ではない。
