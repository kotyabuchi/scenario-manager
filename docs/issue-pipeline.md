# issue 自動対応パイプライン

GitHub の issue に付けたラベルを合図に、Claude（GitHub Actions 上の Claude Code）が
**調査 → （人が承認）→ 実装 → PR 作成** を1件ずつ順番に進める仕組み。

## 流れとラベル

| ラベル | 付ける人 | 意味 | 次に起きること |
|--------|---------|------|---------------|
| `起票` | 人 | 調査してほしい | 自動で調査が始まる |
| `調査中` | 自動 | Claude が調査している | 終わると調査結果をコメントする |
| `調査済み` | 自動 | 調査結果と実装方針がコメントにある | 人が読んで判断する |
| `承認済み` | 人 | この方針で実装してよい | 自動で実装が始まる |
| `作業中` | 自動 | Claude が実装している | 終わると PR を作る |
| `レビュー中` | 自動 | PR ができた | 人がレビューしてマージする |
| `完了` | 自動 | PR がマージされた | issue は閉じる |
| `要確認` | 自動 | Claude が止まった（質問・失敗） | コメントを読んで回答し、ラベルを付け直す |

状態ラベル（上の8つ）は1つの issue に1つだけ付く。付け替えはワークフローが行う。

```
起票 ─▶ 調査中 ─▶ 調査済み ─(人が承認)─▶ 承認済み ─▶ 作業中 ─▶ レビュー中 ─(マージ)─▶ 完了
          │                                     │                  │
          └──────────────▶ 要確認 ◀─────────────┘     (マージせず閉じる)┘
```

### 使い方

1. issue を書いて `起票` を付ける（`priority:high` などがあれば優先度順に処理する）
2. しばらくすると「調査結果（Claude）」がコメントされ、`調査済み` になる
3. 方針でよければ `承認済み` を付ける。直したいところがあれば、先に issue へコメントで指示を書いてから付ける
4. 実装が終わると PR ができて `レビュー中` になる。直してほしい点は PR に `@claude ...` とコメントする
5. PR をマージすると issue が閉じて `完了` になる

`要確認` になったら、Claude のコメントに回答を書いてから、調査からやり直すなら `起票`、実装からなら `承認済み` を付け直す。
調査を飛ばしていきなり `承認済み` を付けてもよい（その場合は実装の中で調べる）。

## 仕組み

| ファイル | 役割 |
|---------|------|
| `.github/workflows/issue-pipeline.yml` | 本体。待ち行列から1件選び、調査または実装をする |
| `.github/workflows/issue-pipeline-kick.yml` | `起票` / `承認済み` が付いたら本体を起動する |
| `.github/workflows/issue-pipeline-pr.yml` | パイプラインの PR が閉じたら issue のラベルを更新する |
| `.github/workflows/claude.yml` | コメントの `@claude` に応える（PR のレビュー指摘の修正など） |
| `.github/scripts/issue-pipeline/` | 本体から呼ぶスクリプト（ラベル定義・選択・結果の反映） |
| `scripts/issue-pipeline/setup-labels.sh` | ラベルを作る |

- **1件ずつ**: 本体は `concurrency: issue-pipeline` で同時に1つしか動かない。1件終えるたびに自分をもう一度起動し、待ち行列が空になるまで続ける。取りこぼし対策として3時間おきにも起動する。
- **順番**: `承認済み`（実装）を `起票`（調査）より先に、同じ段階なら `priority:high` → `mid` → `low` → なし、同じ優先度なら古い順。
- **権限**: `起票` / `承認済み` を付けたのが書き込み権限のある人（admin / maintain / write）の場合だけ処理する。Claude に渡す issue のコメントも、書き込み権限のある人とパイプライン自身のものだけに絞る（公開リポジトリなので、他人のコメントによるプロンプトインジェクションを防ぐため）。
- **ラベルとコメントはワークフローが付ける**: Claude には gh での issue 編集を禁止し、結果を JSON（`--json-schema`）で返させる。実装段階では PR が本当にできたかを GitHub に問い合わせてから `レビュー中` にする。
- **PR は Claude GitHub App のトークンで作る**: `GITHUB_TOKEN` で作った PR では CI（`test.yml`）が動かないため。
- **この環境でできないこと**: E2E・Supabase・`pnpm quality:changed` は動かない。Claude は `pnpm check` / `pnpm typecheck` / 関係する Vitest まで確認し、残りは PR の CI に任せる。Codex ハーネスも使わない。`.github/workflows/` は Claude GitHub App の権限で変更できない。

## 最初の設定（リポジトリの管理者が1回だけ）

1. **Claude の API 組織を作る**: claude.ai の「設定 → 請求 → API クレジット」の「組織を作成」から Claude Console の組織を作る。Max プランの月 $100 の API クレジットがこの組織に入る。
2. **使いすぎ防止**: Console の Settings → Limits で月の利用上限（spend limit）を **$100** にし、Billing の自動チャージ（auto reload）は切っておく。クレジットを使い切ると API が止まるだけで、追加請求は起きない。
3. **API キーを作る**: Console の API keys で新しいキーを作る（名前は例えば `scenario-manager-actions`）。
4. **GitHub に登録する**: リポジトリの Settings → Secrets and variables → Actions → New repository secret で、名前 `ANTHROPIC_API_KEY`、値に 3 のキーを入れる。
5. **Claude GitHub App**: https://github.com/apps/claude がこのリポジトリに入っていることを確かめる（入っていなければインストールする）。
6. **ラベル**: このリポジトリには作成済み。作り直すときや別のリポジトリで使うときは `bash scripts/issue-pipeline/setup-labels.sh` を実行する。

任意: リポジトリの Variables に `CLAUDE_ISSUE_MODEL` を作るとモデルを変えられる（既定は `claude-opus-5-5`）。安く済ませたいなら `claude-sonnet-5-5`。

## 費用の目安

API は使った分だけ月 $100 のクレジットから引かれる（Claude Opus 5.5 は入力 $4 / 出力 $20、100万トークンあたり）。
1回あたりの目安は調査で数十セント〜$2、実装で $2〜$8 ほど（issue の大きさで大きく変わる）。実際の額は Console の Usage で確認する。
暴走を防ぐため、1回の上限を調査 60 ターン・40 分、実装 200 ターン・100 分にしている。
GitHub Actions の実行時間は公開リポジトリなので無料。

## 止めたいとき

- 一時停止: GitHub の Actions → Issue Pipeline → 「…」→ Disable workflow（Issue Pipeline Kick も同様）
- 特定の issue だけ止める: その issue の `起票` / `承認済み` を外す（実行中のものは Actions の画面から Cancel）
- 実行が途中で強制終了して `調査中` / `作業中` のまま残ったら、ラベルを付け直せばやり直せる
