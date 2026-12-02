import * as styles from './styles';

type PillVariants = NonNullable<Parameters<typeof styles.pill>[0]>;
export type PillTone = NonNullable<PillVariants['tone']>;
type PillSize = NonNullable<PillVariants['size']>;

export type PillProps = {
  /** ラベル本文 */
  children: React.ReactNode;
  /** 色（状態・カテゴリ） @default 'gray' */
  tone?: PillTone;
  /** サイズ @default 'md' */
  size?: PillSize;
  /** ステータスドットを表示するか @default false */
  dot?: boolean;
  /** 追加クラス名 */
  className?: string | undefined;
  /**
   * `tone="custom"` の背景色・文字色・ドット色を上書きする CSS 変数。
   */
  style?:
    | Partial<Record<'--pill-bg' | '--pill-text' | '--pill-dot', string>>
    | undefined;
  /** テスト・識別用 */
  'data-testid'?: string | undefined;
} & Pick<React.AriaAttributes, 'aria-hidden'>;

/**
 * Badge と Tag で共有する静的なラベル。
 *
 * @example
 * // 静的なステータス表示（Badge 相当）
 * <Pill tone="pink" dot>募集中</Pill>
 */
export const Pill = ({
  children,
  tone = 'gray',
  size = 'md',
  dot = false,
  className,
  style,
  ...attributes
}: PillProps) => {
  const classNames = `${styles.pill({ tone, size })} ${className ?? ''}`;

  return (
    <span
      className={classNames}
      // biome-ignore lint/plugin: DB 由来のタグ色を CSS 変数で注入する
      style={style as React.CSSProperties | undefined}
      {...attributes}
    >
      {dot && (
        <span data-testid="pill-dot" className={styles.pillDot({ tone })} />
      )}
      <span>{children}</span>
    </span>
  );
};
