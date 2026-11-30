import * as styles from './styles';

export type PillTone =
  | 'gray'
  | 'green'
  | 'pink'
  | 'orange'
  | 'red'
  | 'purple'
  | 'muted'
  | 'neutralSubtle'
  /** データ駆動の動的色。`style` で `--pill-bg` / `--pill-text` を注入して使う（Tag が利用） */
  | 'custom';
type PillSize = 'xs' | 'sm' | 'md';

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
   * インラインスタイル。`tone="custom"` で CSS 変数（`--pill-bg` / `--pill-text`）を
   * 注入する用途に限定する（データ駆動の動的色のみ）。
   */
  style?: React.CSSProperties | undefined;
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
    <span className={classNames} style={style} {...attributes}>
      {dot && (
        <span data-testid="pill-dot" className={styles.pillDot({ tone })} />
      )}
      <span className={size === 'xs' ? undefined : styles.pillLabel}>
        {children}
      </span>
    </span>
  );
};
