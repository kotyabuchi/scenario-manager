# UI-07 セッション画面の刷新

更新日: 2026-09-30。対象は公開卓・参加予定・参加履歴の一覧、セッション詳細、作成フォーム、日程調整。シナリオ一覧・詳細と同じ紙色の面、控えめな影、緑の操作色に揃えた。以下の画像は生成案ではなく、変更前後のアプリまたはStorybookを実際に描画したキャプチャ。デスクトップは 1440×900、スマホは 390×844。

[全画面をまとめて比較するHTML](index.html) では画面ごとにBefore/Afterを並べ、PC・スマホで絞り込み、画像を拡大できる。

| 画面 | 変更前 | 変更後 |
| --- | --- | --- |
| 公開卓一覧・デスクトップ | [Before](baseline/session-list-app-desktop.png) | [After](after/session-list-app-desktop.png) |
| 公開卓一覧・スマホ | [Before](baseline/session-list-app-mobile.png) | [After](after/session-list-app-mobile.png) |
| セッション詳細・デスクトップ（管理者Story） | [Before](baseline/session-detail-desktop.png) | [After](after/session-detail-story-desktop.png) |
| セッション詳細・スマホ（管理者Story） | [Before](baseline/session-detail-mobile.png) | [After](after/session-detail-story-mobile.png) |
| 作成フォーム・デスクトップ | [Before](baseline/session-form-desktop.png) | [After](after/session-form-desktop.png) |
| 作成フォーム・スマホ | [Before](baseline/session-form-mobile.png) | [After](after/session-form-mobile.png) |
| 日程提出・デスクトップ | [Before](baseline/availability-submit-desktop.png) | [After](after/availability-submit-desktop.png) |
| 日程提出・スマホ | [Before](baseline/availability-submit-mobile.png) | [After](after/availability-submit-mobile.png) |
| 参加予定カード・スマホ | [Before](baseline/upcoming-mobile.png) | [After](after/upcoming-mobile.png) |
| 参加予定カレンダー・デスクトップ | [Before](baseline/upcoming-calendar-desktop.png) | [After](after/upcoming-calendar-desktop.png) |

追加の確認画像: [日程確定・PC](after/availability-confirm-desktop.png)・[スマホ](after/availability-confirm-mobile.png)、[参加予定カレンダー・スマホ](after/upcoming-calendar-mobile.png)、[検索0件・スマホ](after/session-list-filtered-empty-mobile.png)、[管理者向け詳細・PC](after/session-detail-story-desktop.png)、[自分のスケジュール・スマホ](after/availability-own-schedule-mobile.png)。Storybookの作成フォームは認証や保存を伴わない描画用の状態。日程調整Storyは未来の日付を使い、開いた月とサンプル日程を一致させている。

詳細の主比較はBefore/Afterとも管理者Storyを使い、操作ボタンの配置を同じ権限で確認できる。未ログインの実アプリ表示は[PC](after/session-detail-app-desktop.png)・[スマホ](after/session-detail-app-mobile.png)に別掲する。未ログインの準備中セッションには管理者操作は表示されない。

公開卓の検索パネルはスマホで2列に組み替え、シナリオ名と検索ボタンを全幅にした。カードから内容のない大きなサムネイル面を除き、システム・タイトル・日時・人数を先に読める構成にした。参加予定・履歴のカード、フィルター、カレンダーも同じ面と文字色に揃えた。詳細の進行ステップはスマホで4段階すべてが収まる。作成・日程調整はフォームとカードの背景、余白、状態色を揃えた。

動作上は、Storybookの作成フォームでシナリオ検索モーダルがReact hookエラーになる問題を修正した。未ログインで公開セッション詳細を開くと日程テーブルの権限エラーが404に見えていたため、ゲスト表示では参加者向け日程データを取得しない。公開卓の検索・並び替え・追加読み込みが呼ぶAPIが存在しなかったため追加し、開催日範囲を検索に反映した。結果0件では条件の見直しとクリア操作を提示する。

TypeScript、Biome、関連77テストを通過。実ブラウザではゲストの公開卓一覧・詳細、検索0件からのクリア、作成・日程調整のStoryを確認した。検索APIは既定条件と0件条件で200、不正な日付・件数で400を確認した。

未完了の確認: 認証済みの参加予定・履歴・作成・日程送信は実データで操作していない。実機のセーフエリア、長文・大量件数、送信失敗、日程確定後の遷移も確認する。これらを終えるまでUI-07は「実装中」とする。

## 2026-09-30 追加調整

- セッション一覧はシナリオ一覧と同様にタブ・検索・結果を一枚のパネルに収めた。選択タブは `primary.default` と白文字、未選択タブのホバーは `primary.subtleHover` と `primary.default` を使い、文字を上下中央に配置した。
- 詳細の独立ヘッダーを廃止。セッション名を基本情報の見出しに置き、募集終了・日程確定・完了などの操作を進行フェーズ右上へ移した。フェーズバッジを除き、申請管理は参加者セクションの導線だけにした。日程提出・キャンセルなどは右下の操作メニューにまとめた。
- 作成フォームの4セクションはBentoGridを撤回し、PC・スマホとも入力順の縦並びに戻した。入力とバリデーションは維持した。
- 参加予定カレンダーは月見出しと各日付を中央上に配置し、縦の罫線を除去。週単位の横線を `primary.100` にし、セル間2pxを保ちながら連続する前後月の日付背景をつないだ。
- 日程提出の自分のスケジュールは日本語の曜日、日付と時間帯の視覚的な余白、時間帯の右に括弧付きの所要時間を表示した。スマホでは日付と時間帯を2行に分ける。
- PC・390px・320pxの描画を確認し、TypeScript、Biome、関連44テストを通過。比較HTMLの30画像参照とPC／スマホ絞り込みも確認した。

## 2026-09-30 追加の見直し

- 一覧のタブ台座は紙色と同化しない純白に変更。検索とフィルター、詳細の各セクション、作成フォーム、カレンダー、日程調整は共通の `sectionSurface` を使い、スマホでは紙色の背景を画面幅までつなげ、影・外枠を外して区切り線と余白で構成する。
- 詳細の操作メニューからキャンセル確認ダイアログが開くこと、申請管理の導線が参加者セクションだけにあることをStorybookで確認した。
- デスクトップ・390px・320pxのStorybook、ゲストの実アプリを確認。TypeScript、Biome、関連テストを通過した。
- 比較HTMLのAfter画像を更新した。認証済みの実データ操作と実機セーフエリアは引き続き未検証。

## 2026-10-01 実装の整合性修正

- 公開卓の「残り席順」はセッションに保持された残席数をDBで降順に並べ、安定した順序でページ分割する。日時順への代用を廃止した。
- カードの定員はシナリオの推奨人数ではなく、セッション固有の定員を使う。参加人数は確定済みのGM・PLのみ数える。
- 異なる残席数のテスト用セッションを使い、ページをまたいだ並び順を統合テストで確認した。
