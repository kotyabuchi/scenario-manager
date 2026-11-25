# React コンポーネントルール

## 定義スタイル

- **一般コンポーネント**: アロー関数 + `export const` で定義
- **Next.js固有ファイル** (`page.tsx`, `layout.tsx`等): `export default function` で定義

```typescript
// 一般コンポーネント（アロー関数）
export const Button = ({ variant, onClick }: ButtonProps) => {
  return <button onClick={onClick}>{/* ... */}</button>
}

// Next.js固有ファイル（function宣言）
export default function HomePage() {
  return <main>...</main>
}
```

## ディレクトリ構造

```
src/components/elements/Button/
├── Button.tsx           # コンポーネント本体
├── styles.ts            # スタイル定義
├── Button.stories.tsx   # Storybook
├── Button.test.tsx      # テスト（必要な場合）
└── index.ts             # エクスポート
```

**index.ts**:
```typescript
export { Button } from './Button'
export type { ButtonProps } from './Button'
```

## エクスポート形式

- **ファイル末尾での`export default`は禁止**
- Next.js固有ファイル: `export default function 関数名()` で直接定義
- その他のファイル: `export const` で直接定義

```typescript
// NG - ファイル末尾でのexport default
const MyComponent = () => { ... }
export default MyComponent  // ❌

// OK - 定義時に直接export
export const MyComponent = () => { ... }  // ✅
export default function PageComponent() { ... }  // ✅（page.tsx等のみ）
```

## コンポーネントの分離

- **1ファイル1コンポーネントを原則とする**
- 複数のコンポーネントを同一ファイルに定義しない
- 関連するコンポーネントは`_components/`ディレクトリに分離

```
src/app/(auth)/login/
├── page.tsx              # メインのページコンポーネントのみ
├── styles.ts             # ページのスタイル定義
└── _components/
    ├── LoginContent.tsx  # ログインフォーム本体
    ├── LoginFallback.tsx # ローディング表示
    └── DiscordIcon.tsx   # アイコンコンポーネント
```

## コンポーネントの責務

1つのコンポーネントが抱えるものを絞る。原則は `engineering-principles.md` の「モジュール化し、関心事を分離する」。予防的に分けすぎない（同原則の「いちばん単純な実装」）。

### データの取得・組み立て

- DB 操作は `adapter.ts`、ページが表示に使う形への組み立て（複数 adapter の呼び出し・認証状態との合成）は同階層の `viewModel.ts` に置く（例: `scenarios/[id]/viewModel.ts`）。
- `page.tsx` は viewModel を呼んで描画するだけにする。UI コンポーネントの中でデータ取得や整形をしない。

### 状態とイベント処理

- 状態・副作用・イベント処理が表示の見通しを悪くするほど増えたら、カスタムフック（`useXxx.ts`）に切り出す。1か所でしか使わないフックはそのコンポーネントと同じ階層に置き、複数画面で使うものだけ `src/hooks/` に置く。
- 表示コンポーネントは props を受け取って描画することに専念させ、Server Action などは props か呼び出し側から渡す（Storybook でモックできる形にする）。

### 置き場所

| 置き場所 | 置くもの |
|---------|---------|
| `src/components/elements/` | 業務に依存しない基本部品（Button, Select, Input, Badge 等） |
| `src/components/blocks/` | 複数画面で使う複合部品（SideMenu, FilterPanel, SectionToc 等） |
| `src/app/**/_components/` | その画面だけで使う部品 |

- まず `_components/` に置き、**2つ目の画面で必要になった時点で** `blocks/`（または `elements/`）へ移す。先回りして共通化しない。

### 見た目のバリエーション

- 共通部品の見た目の違いは、その部品の**レシピのバリアント**（`src/styles/recipes/*.ts` / 部品の `styles.ts` の `cva`）で表す。使う側で上書きスタイルを重ねて別物にしない。
- 既存の共通部品で表せない見た目が必要になったら、**専用の部品を作り直さず**、共通部品にバリアントを追加する（またはレシピを直す）。全画面の見た目を1か所で揃えるため。

### 分ける目安

- 1つのコンポーネントの中で、独立して名前を付けられる塊（ヘッダー、一覧の1行、空状態など）が増え、ファイルを読んで全体を把握しにくくなったら `_components/` に分ける。行数そのものではなく、責務が2つ以上になったかで判断する。

## Storybook（必須）

**すべてのUIコンポーネントにStorybookを用意する。**

データやアカウントを用意しなくても各状態を確認できるようにするため、コンポーネント作成・リファクタリング時にStoriesファイルも必ず作成する。

### 対象
- `src/components/elements/` 配下の基本コンポーネント
- `src/components/blocks/` 配下の複合コンポーネント
- `src/app/*/_components/` 配下のページ固有コンポーネント（ダイアログ、モーダル、フォーム等）

### ページ全体のStory（必須）

- ページの新規作成・主要な改修では、部品単体に加えてページ全体のStoryを用意する。
- 実画面と共有するレイアウトを使い、ヘッダー・サイドメニュー・モバイルナビを含める。Story専用にアプリの外枠を複製しない。
- 認証・データ取得・更新はモックで完結させ、実アカウントやDB接続なしで確認できるようにする。
- PCとスマホで確認し、一覧・詳細・空状態・読み込み中・エラー・権限差など、そのページに必要な状態を揃える。

### Story Titleの形式（必須）

- ページ全体: `Pages/<機能名>/<画面名>`。例: `Pages/Sessions/一覧`、`Pages/Sessions/詳細`、`Pages/Recruitments/一覧`。
- ページ固有部品: `Pages/<機能名>/<画面名>/Components/<部品名>`。
- 共通部品: `Components/...` など、`Pages` の外に分類する。
- 機能名は `Sessions`、`Recruitments`、`Scenarios`、`Home`、`Feedback` などルートの責務に合わせ、画面名は `一覧`、`詳細`、`履歴`、`作成` など日本語に揃える。
- `meta.title` は静的な文字列で記述する。Title変更時は固定Story IDを参照するテストやリンクも更新する。

### 対象外
- `page.tsx`, `layout.tsx` 等のNext.js固有ファイルそのもの（非同期のデータ取得を除いた表示部分と共通レイアウトでページStoryを構成する）
- `styles.ts`, `schema.ts`, `adapter.ts` 等の非UIファイル

### Stories に含めるべき状態
- デフォルト状態
- 主要なバリエーション（Props違い）
- インタラクション状態（入力中、送信中、エラー等）
- エッジケース（データなし、長文テキスト等）

### Server Actionsのモック
Server Actionsを受け取るコンポーネントでは、Storybookの`args`でモック関数を渡す:

```typescript
export const Default: Story = {
  args: {
    onSubmit: async (data) => {
      console.log('Mock submit:', data)
    },
  },
}
```

---

## Server Components / Client Components

- デフォルトはServer Component
- Client Componentには`'use client'`をファイル先頭に記述
- ファイル名での区別はしない

```typescript
// Client Component
'use client'

import { useState } from 'react'

export const Counter = () => {
  const [count, setCount] = useState(0)
  // ...
}
```

## Propsの受け取り

```typescript
// 分割代入で受け取る
export const Button = ({ variant, size = 'md', children }: ButtonProps) => {
  // ...
}

// children を含む場合
type ButtonProps = {
  variant: 'primary' | 'secondary'
} & React.PropsWithChildren
```

## 楽観的更新（Optimistic Updates）

**すべての更新系操作で楽観的更新を使用する。**

```typescript
import { useOptimistic, useTransition } from 'react';

const MyComponent = ({ value, onUpdate }: Props) => {
  const [, startTransition] = useTransition();
  const [optimisticValue, setOptimisticValue] = useOptimistic(value);

  const handleClick = () => {
    setOptimisticValue(!optimisticValue);  // 即座にUIを更新
    startTransition(async () => {
      await onUpdate();  // バックグラウンドでServer Action実行
    });
  };

  return <button onClick={handleClick}>{optimisticValue ? 'ON' : 'OFF'}</button>;
};
```

**理由**: ユーザーは操作の結果を即座に確認でき、UXが向上する。サーバーエラー時は自動的にロールバックされる。
