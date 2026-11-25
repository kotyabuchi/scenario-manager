# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

TRPG（テーブルトークRPG）のシナリオとセッションを管理するWebアプリケーション。

## Communication Style

- ユーザーの提案や意見に対して、技術的に問題がある場合は明確に反論すること
- 「その通りです」「良いアイデアですね」等の同調から入らない。まず技術的な評価を述べる
- 間違いを指摘する際は遠慮せず、根拠とともに代替案を提示する
- ユーザーが間違っている場合、同意してから修正するのではなく、最初から正しい方向を示す
- コードレビューでは「問題なし」より「問題の発見」を優先する姿勢で臨む

## Commands

| コマンド | 用途 |
|---------|------|
| `pnpm dev` | 開発サーバー起動（Turbopack） |
| `pnpm build` | ビルド |
| `pnpm check` | lint + format 一括実行 |
| `pnpm vitest` | テスト実行（`vitest run` のエイリアス。`run` を重ねて付けない） |
| `pnpm storybook` | Storybook（port 6006） |
| `pnpm prepare` | PandaCSS コード生成 |

## Tech Stack

- **Framework**: Next.js 16 (App Router, Turbopack)
- **Database**: PostgreSQL (Supabase) — Supabase JS Client
- **Styling**: PandaCSS（`@/styled-system/*`）
- **UI**: Ark UI + 自作コンポーネント
- **Linter/Formatter**: Biome
- **Testing**: Vitest + Storybook + Playwright
- **Hosting**: Cloudflare Pages (via OpenNext)

## Directory Structure

```
src/
├── app/                    # Next.js App Router
│   ├── (auth)/            # 認証グループ
│   └── (main)/            # メイングループ
│       └── [feature]/
│           ├── page.tsx        # ページ（Server Component）
│           ├── interface.ts    # 型定義
│           ├── adapter.ts      # DB操作
│           └── _components/    # ページ固有コンポーネント
├── components/
│   ├── elements/          # 基本コンポーネント
│   └── blocks/            # 複合コンポーネント
├── db/                    # Supabase型・ヘルパー
├── hooks/                 # カスタムフック
├── lib/                   # ユーティリティ
├── types/                 # 共通型定義
└── styles/                # PandaCSSトークン・レシピ
```

## Key Patterns

| パターン | 概要 | 詳細参照 |
|---------|------|---------|
| DBアクセス | `createClient()` + Supabase生成型 | - |
| 型安全ルーティング | `typedRoutes: true` | - |
| パスエイリアス | `@/*` → `src/*` | - |
| Result型 | `ok`, `err` でエラーハンドリング | `error-handling.md` |
| Null/Undefinedチェック | `ramda` の `isNil` を使用 | `error-handling.md` |
| スタイル分離 | 同階層の `styles.ts` に定義 | `styling-rules.md` |
| 楽観的更新 | `useOptimistic` + `useTransition` | `react-rules.md` |
| アイコン | @phosphor-icons/react を使用（絵文字禁止） | `icons.md` |
| ログ出力 | LogTape を使用（console禁止） | `logging.md` |

## Rules Reference

| ルールファイル | 内容 |
|---------------|------|
| `engineering-principles.md` | 開発の原則（後方互換を残さない、最小実装、段階的成長、暫定案禁止、既存依存・成熟ライブラリ優先）。他のルールより優先 |
| `coding-standards.md` | 命名規則、Import順序、コメント、Git |
| `typescript-rules.md` | 型厳格さ、Single Source of Truth |
| `react-rules.md` | コンポーネント定義、楽観的更新 |
| `styling-rules.md` | PandaCSS、UIデザインガイドライン |
| `form-rules.md` | React Hook Form + Zod、nuqs |
| `error-handling.md` | Result型、isNil |
| `logging.md` | LogTape使用方法 |
| `icons.md` | @phosphor-icons/react 使用規約 |
| `accessibility.md` | WCAG 2.1 AA準拠 |
| `plan-mode.md` | Planエージェント使用ガイド |
| `agent-strategy.md` | サブエージェント活用、プロセス管理 |
| `tdd-workflow.md` | TDD開発フロー、スキル一覧 |
| `testing-patterns.md` | テスト安定化（E2Eポート運用、セレクタ鉄則、共有DBフレーク対策、a11y/コンポーネント落とし穴） |
| `bash-rules.md` | Bashコマンド実行ルール |
| `terminology.md` | UI用語の使い分け（スケジュール/日程） |
| `codex-harness.md` | Codex CLI 経由の実装フロー（計画→指示→自動ゲート→レビュー→差し戻し） |

すべてのルールファイルは `.claude/rules/` に配置。

## Skills Reference

| スキル | フェーズ | 用途 |
|--------|---------|------|
| `/requirements` | 要件定義 | 詳細仕様の策定 |
| `/pencil-design` | UIデザイン | Pencilでデザイン作成 |
| `/stitch-design` | UIデザイン | Google Stitch MCPでデザイン生成 |
| `/gen-test` | Red | 失敗するテストを生成 |
| `/fix-bug` | バグ修正 | 再現テスト → 修正 |
| `/redesign` | UI更新 | Pencilデザインからリデザイン |
| `/review-fix` | レビュー | コード規約準拠チェック |
| `/review-diff` | レビュー | 未コミット差分の多角的レビュー |
| `/review-plan` | レビュー | 実装計画の多角的レビュー |
| `/apply-review` | レビュー反映 | コードレビュー指摘をコードに反映 |
| `/apply-plan-review` | レビュー反映 | 計画レビュー指摘を計画に反映 |
| `/exec-plan` | 実装 | 計画をTodoList化して順次実装 |
| `/codex-implement` | 実装 | Codex CLIに実装させるハーネスを起動（`codex-harness.md`） |
| `/find-duplicates` | 保守 | 重複コード検出・リファクタリング提案 |
| `/serena` | 汎用 | 調査・設計・実装 |
| `/vibe` | Worktree | git worktree管理 |
| `/supabase-migrate` | DB | マイグレーション適用 & 型再生成 |

## Memory Files Reference

Serenaメモリ（`.serena/memories/`）:
- `ui-design-system.md` - カラーパレット、コンポーネントパターン
- `ui-component-behavior.md` - コンポーネント動作仕様
- `ark-ui-pandacss-styling.md` - Ark UI + PandaCSSスタイリング

## Progress Management

**進捗管理ファイル**: `.claude/PROGRESS.md`

| 状態 | マーク | 用途 |
|------|--------|------|
| 未着手 | `[ ]` | タスク未開始、テスト不在 |
| 作業中 | `[→]` | タスク着手中 |
| 一部完了 | `[-]` | テストskip/偽陽性（コードは存在） |
| 完了 | `[x]` | タスク完了、テスト通過 |

## Database Schema

主要テーブル: `users`, `scenarios`, `scenario_systems`, `tags`, `game_sessions`, `game_schedules`, `session_participants`, `user_reviews`

- ID生成: ULID（26文字）
- タイムスタンプ: `created_at`, `updated_at` は自動設定

## Deployment

- **本番環境**: Cloudflare Pages
- **ビルド**: `pnpm build:cloudflare`
- **デプロイ**: `pnpm deploy`
- **本番URL**: https://scenario-manager.kotyabuchi.workers.dev
