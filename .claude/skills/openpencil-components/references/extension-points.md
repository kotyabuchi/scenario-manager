# 未登録部品を追加するときの拡張箇所

以下は調査の入口であり、固定の全対応表ではない。現在の実装を確認し、依頼対象に必要な範囲だけ変更する。

| 対象 | 確認・拡張する内容 |
| --- | --- |
| 実装・Story・Pandaレシピ | 公開Props、主要状態、モック、固定Story ID、レシピの登録先。見た目専用のPropsを実装へ推測追加しない |
| `docs/designs/openpencil/project.json` | source/storyFile、recipeKind/recipe、対象セレクター、captures、designProperties、bindings、viewportとの対応 |
| `tools/openpencil/workflow.mjs` | schemaとPandaの実効レシピ・トークン出力、入力ハッシュ。新しい形式が必要な場合だけ拡張 |
| `tools/openpencil/matrix.mjs` | 現在はButton・Select・SelectMenu・IconButton・Badge向け。状態列挙、Story ID、文字トークン、各バリアント軸を対象に合わせる。生成済み契約を先にsyncする |
| `tools/openpencil/visual.mjs` | Storyを対象状態へ操作する処理、Portal、対象要素、SVG・文字・実測値の採取。既存のSelect固有操作を他部品へ流用しない |
| `tools/openpencil/native.mjs` | 部品名に応じた文字・アイコン・ルート寸法・バインド・光学位置の処理。Button用HUGやSelect用Fillを他部品に決め打ちしない |
| `tools/openpencil/library.mjs` | 部品セット化、初期バリアント、文字プロパティ、既定値、再利用時のリサイズ、バリアント比較・文字変更の検証。TEXTのある部品だけにプロパティを公開する。契約の既定値と部品ごとのHUG/FIXEDを維持し、未対応部品には明示的な対応を追加する |
| `tools/openpencil/behavior.mjs` | Button・Selectの操作に加え、behavior-additionsでIconButtonの操作と非操作Badgeの表示を検証。新部品の実操作を追加する |
| `checkLibrary`等の期待件数 | 操作数・文字変更数の固定値が新部品と矛盾しないか確認。画像比較を減らして成功させない |

Badgeはbadge-adapter.mjsがPandaのparseFile結果からPill/pillDotのcvaを一意に取得し、Badgeのtone対応・JSXの固定Props・既定値をASTで投影する。依存のPill本体/stylesも契約へハッシュ固定する。追加部品の既定値は契約のrecipeDefinition.defaultVariantsを使い、library側へ別の固定値を作らない。IconButtonにはTEXTプロパティを要求せず、BadgeはLabelと文字列showDot軸を既存React Propsへ対応付ける。

ローカルcvaなど、登録レシピを持たない部品では、既存スタイルを読み取るアダプター追加とレシピ登録を比較し、必要な最小の経路を選ぶ。OpenPencilへの追加だけを理由に、実装部品の公開APIや外観を変更しない。

トークンを照会する際は利用可能なPandaCSS MCPを先に使う。利用不可の場合はPandaが解析した契約を使い、生成元を編集する必要がある場合だけ該当設定を読む。

## 最小の対応メモ

対象ごとに、作業中のメモまたは既存の設計資料へ次を残す。別の巨大な部品仕様書は作らない。

- 実装import元と公開Props、Story ID、レシピ／スロット。
- 各デザインプロパティからReact Props・状態への対応。
- 対象状態・viewportと、その状態をStorybook上で作る操作。
- 変数へバインドする項目・参照名、未変換値、保持する実測値。
- 保存後のインスタンスで確認する文字変更・バリアント切り替え・幅変更・操作。

既存ツールに未対応箇所があっても、ライブラリの追加依頼では実装と検証を進める。必要な仕様が根拠から決められない部分だけ確認し、その間に他の調査・実装を進める。
調査だけの依頼では、未対応箇所と必要な拡張を報告するところまでにする。

## 再生成時の注意

- matrixはgenerated契約を入力にする。Panda変更 → 必要ならprepare → sync → matrix → sync → checkの順にする。
- capturesを手動で追加した場合、matrixが保持するか確かめてから実行する。
- 部分採取はindexを全件の記録と置き換える。ライブラリ生成前には全件採取を行う。
- 新部品に増えた検証ケースを記録し、旧manifestの件数で完成判定しない。
