'use client';

import * as styles from './styles';

import { underlineLabel } from '@/styles/interaction';

type BrowseFilterClearButtonProps = {
  label: string;
  onClick: () => void;
};

/** 絞り込みの選択を解除する。 */
export const BrowseFilterClearButton = ({
  label,
  onClick,
}: BrowseFilterClearButtonProps) => (
  <button type="button" className={styles.clearButton} onClick={onClick}>
    <span className={underlineLabel}>{label}</span>
  </button>
);
