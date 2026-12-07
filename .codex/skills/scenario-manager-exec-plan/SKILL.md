---
name: scenario-manager-exec-plan
description: docs/plans/配下の実装計画を実行に移す。プランのStepをTodoListに変換し、サブエージェントを活用して順次実装する。「プランを実行して」「計画を実装して」「exec-plan」で起動。
argument-hint: "[plan-file-name]"
---
<!-- Generated for Codex from .claude/skills/exec-plan. Edit the source skill and re-run scripts/export-codex-skills.ps1. -->

> Codex adaptation note
>
> - This is a generated Codex-oriented copy of the original skill "exec-plan".
> - Claude-specific tool names may appear in the text; interpret them with Codex equivalents (for example, task list updates => update_plan, user prompts => direct user questions / equest_user_input when available).
> - Linked/exported skill name: "scenario-manager-exec-plan".

# Exec Plan - 実装計画の実行

`docs/plans/` 配下のプランファイルを読み込み、各Step/Batchを TodoList に変換して順次実装する。

## When to Use

- `/review-plan` でレビュー済みの計画を実装に移したい
- 実装計画の各Stepを順番に、サブエージェントを活用して実行したい
- 大きな計画を管理しながら段階的に進めたい

## Instructions

### Step 1: 対象プランの特定

引数 `$ARGUMENTS` が指定されている場合:
- `docs/plans/` 内で一致するファイルを探す（拡張子 `.md` は省略可能）

引数がない場合:
- `docs/plans/` 直下の `.md` ファイル（完了した計画を置く `done/` は除く）を更新日時の降順で取得
- **最新4件をユーザーに提示し、user confirmation (Codex: ask directly / request_user_input when available) で選択させる**

```
選択肢の表示形式:
1. {ファイル名} — {計画タイトル（# 見出し）}
2. ...
3. ...
4. ...
```

対象ファイルが見つからない場合はエラーメッセージを出して終了。

### Step 2: プランの解析

プランファイルを全文読み込み、実装単位を抽出する。

プランは `.claude/templates/plan-template.md` に従った統一フォーマットで記述されている。

**抽出ルール**:
1. `## Batch N:` 見出しを「Batch（大単位）」として抽出
2. Batch 内の `### Step N-M.` を「Step（小単位）」として抽出
3. `## Batch` で始まらない `##` 見出しはすべてスキップ（Context, 決定事項, 前提条件, ファイル一覧, 検証方法, その他補足セクション）

### Step 3: TodoList の作成

抽出した実装単位を update_plan (task add/update) で TodoList に登録する。

各タスクの形式:
- **subject**: `[Plan] {見出しテキスト}`（例: `[Plan] Batch 1: 公開ページ（認証不要）`）
- **description**: プランから抽出した該当セクションの全内容（テストケース表、コード例、ファイルパス等を含む）
- **activeForm**: `{見出しテキスト}を実装中`

Batch と Step の登録:
- **Batch**: 親タスクとして登録（概要のみ、実装内容は含めない）
- **Step**: Batch 配下の個別タスクとして登録
- Step 間は `addBlockedBy` で順序関係を設定（Step 1-1 → Step 1-2 → ...）
- Batch 間も順序関係を設定（Batch 1 の全 Step 完了 → Batch 2 開始）

**前提条件に事前実装がある場合**:
- 最初のタスクとして `[Plan] 前提実装: {内容}` を登録
- Batch 1 の最初の Step がこのタスクに依存するよう設定

### Step 4: 実装の実行

TodoList の各タスクを上から順番に実行する。

**各タスクの実行フロー**:

1. **update_plan (task add/update)** でステータスを `in_progress` に変更
2. **タスク内容を分析**し、最適な実装方法を決定:

| タスクの内容 | 使用するサブエージェント/ツール |
|---|---|
| テストコードの作成 | `tdd-implementer` エージェント |
| UI コンポーネントの実装 | `ui-implementer` エージェント |
| 複数ファイルにまたがる実装 | `serena-expert` エージェント |
| 1-2ファイルの小さな変更 | 直接編集（サブエージェント不要） |
| E2E テストの作成 | 直接実装 + Playwright テスト実行 |
| リファクタリング | `tdd-refactorer` エージェント |

3. **サブエージェントに渡すプロンプト**には以下を含める:
   - プランの該当セクション全文
   - 関連するプロジェクトルール（CLAUDE.md の要約）
   - 前のタスクで変更したファイルの情報（依存がある場合）

4. **実装完了後**:
   - 編集時の整形は `pnpm check`、限定回帰は `test:unit` / `test:e2e-tools` を使う
   - Batch判定は `pnpm quality:changed --base <開始時に固定した比較元>` に一本化する。readonly lint・型・pure/unit/tools・全体台帳・関連runner・保存receiptを共通規則で検査する
   - requiredのskip/xfail/中断/不足やcleanup失敗を成功にしない。NoOp・legacy既存例外・deferred領域をverifiedと混同しない
   - **update_plan (task add/update)** でステータスを `completed` に変更

5. **実装に失敗した場合**:
   - エラー内容をユーザーに報告
   - タスクは `in_progress` のまま維持
   - ユーザーの指示を待つ（続行 / スキップ / 中断）

### Step 4.5: Batch 間レビューチェックポイント

**Batch 内の全 Step が完了したら、次の Batch に進む前にレビューチェックポイントを実行する。**

詳細は `.claude/rules/plan-mode.md` の「Batch 間レビューチェックポイント」セクションを参照。

**重要**: `/review-diff` は未コミット差分を対象とするため、**コミット前に実行する**。

**実行フロー**:

1. `pnpm quality:changed --base <固定比較元>` を実行し、unique品質receiptと各runnerの結果を確認する。既定の全件shadowを省略した場合はその範囲を記録する
2. 同じ合否は `.claude/rules/testing-patterns.md` を正本にする。操作数・成功件数だけでassertionの十分性を決めず、拒否・失敗・再試行の反例をレビューする
3. **閾値チェック**: `git diff HEAD --stat -- . ":(exclude)docs/"` でファイル数・変更行数を確認
4. **閾値超え**（ファイル数 > 5 or 変更行数 > 100）の場合:
   - `/review-diff` を実行（Skill ツールで呼び出し）
   - 必須指摘があれば修正
5. レビュー通過後（または閾値以下でスキップ時）に `/commit` でコミット
6. **update_plan (task add/update)** で Batch タスクを `completed` に変更
7. 次の Batch に進む

**最終 Batch 完了後は閾値に関係なく `/review-diff` を必ず実行する。**

### Step 5: 完了報告

全タスク完了後、実装結果のサマリーをユーザーに報告する:

- 完了したタスク数 / 全タスク数
- 変更されたファイル一覧（`git status` で取得）
- 失敗またはスキップしたタスクがあればその内容
- レビュー結果のサマリー（各 Batch の評価）

## Error Handling

| 状況 | 対応 |
|------|------|
| プランファイルが見つからない | `docs/plans/` にプランがない旨を報告 |
| プランに実装Stepが見つからない | プランの構造を確認するよう案内 |
| サブエージェントが失敗 | エラー内容を報告し、ユーザーに判断を委ねる |
| lint/テストが失敗 | 修正を試みる。3回失敗したらユーザーに報告 |
| タスク間の依存で問題発生 | 前のタスクの成果物を確認し、必要なら修正 |

## Notes

- このスキルは `/review-plan` → `/apply-plan-review` の後に使う想定
- 大きなプランは複数セッションに分けて実行可能（TodoList は永続化される）
- サブエージェントの選択は目安であり、タスク内容に応じて柔軟に判断する
- 計画のレビューが未実施の場合、先に `/review-plan` を推奨する
