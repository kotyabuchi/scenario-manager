'use client';

import { useEffect, useState } from 'react';
import { isNil } from 'ramda';

import * as styles from './styles';

import { underlineLabel } from '@/styles/interaction';

export type TocSection = {
  /** 対応するセクション要素の id（アンカー先） */
  id: string;
  label: string;
};

export type SectionTocProps = {
  /** 表示するセクション（存在するものだけ渡す） */
  sections: TocSection[];
  /** 並び @default 'vertical' */
  orientation?: 'vertical' | 'horizontal';
  appearance?: 'default' | 'surfaceLinks' | 'rows';
  /** 目次の見出しを参照する場合に指定 */
  ariaLabelledBy?: string;
  /**
   * 現在地を外部制御する場合に指定。未指定なら IntersectionObserver で自動追従。
   */
  activeId?: string;
  scrollContainerRef?: React.RefObject<HTMLElement | null> | undefined;
};

/**
 * SectionToc - 目次（アンカースクロール）
 *
 * **タブではない**: 全セクションは常時ページに存在し、ここはアンカーへスクロール
 * するリンク集（`<nav>` + `<a href="#id">` + `aria-current="location"`）。
 * 未指定時は IntersectionObserver で現在表示中のセクションを自動ハイライト。
 */
export const SectionToc = ({
  sections,
  orientation = 'vertical',
  appearance = 'default',
  ariaLabelledBy,
  activeId,
  scrollContainerRef,
}: SectionTocProps) => {
  const [autoActive, setAutoActive] = useState<string | undefined>(
    sections[0]?.id,
  );
  const active = activeId ?? autoActive;

  useEffect(() => {
    // 制御モード / セクションなし / IO 非対応環境では何もしない
    if (activeId !== undefined) return;
    if (sections.length === 0) return;
    if (typeof IntersectionObserver === 'undefined') return;

    const elements = sections
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;

    // スクロールで通過するだけの中間セクションを拾わないよう、確定を debounce する。
    // これで色・太さ・下線が「止まった時の最終セクション」だけにまとめて切り替わる。
    let timer: ReturnType<typeof setTimeout> | undefined;
    const visible = new Set<Element>();
    const root = scrollContainerRef?.current ?? null;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries) {
          if (isIntersecting) visible.add(target);
          else visible.delete(target);
        }

        // 通知には交差状態が変わった区画だけが含まれる。
        const next = elements.find((element) => visible.has(element))?.id;
        clearTimeout(timer);
        if (!next) return;
        timer = setTimeout(() => setAutoActive(next), 140);
      },
      // 下側を大きく除外して「上端付近のセクション」を選ぶ（上下のパーセントは root の高さ基準なので、
      // スクロール領域の大きさが変わっても追従する）
      {
        root,
        rootMargin: '0px 0px -70% 0px',
        threshold: [0, 1],
      },
    );

    for (const el of elements) observer.observe(el);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, [sections, activeId, scrollContainerRef]);

  if (sections.length === 0) return null;

  const handleClick = (e: React.MouseEvent, id: string) => {
    const el = document.getElementById(id);
    if (el) {
      e.preventDefault();
      const behavior = 'smooth';
      const root = scrollContainerRef?.current;
      if (root) {
        root.scrollTo({
          top:
            root.scrollTop +
            el.getBoundingClientRect().top -
            root.getBoundingClientRect().top,
          behavior,
        });
      } else {
        el.scrollIntoView({ behavior, block: 'start' });
      }
    }
  };

  return (
    <nav
      aria-label={isNil(ariaLabelledBy) ? '目次' : undefined}
      aria-labelledby={ariaLabelledBy}
      className={
        appearance === 'surfaceLinks'
          ? styles.surfaceNav
          : styles.nav({
              orientation: appearance === 'rows' ? 'vertical' : orientation,
            })
      }
    >
      {sections.map((section) => {
        const isActive = section.id === active;
        return (
          <a
            key={section.id}
            href={`#${section.id}`}
            aria-current={isActive ? 'location' : undefined}
            className={
              appearance === 'surfaceLinks'
                ? styles.surfaceItem({ active: isActive })
                : appearance === 'rows'
                  ? styles.rowItem
                  : styles.itemClassName({ orientation, active: isActive })
            }
            onClick={(e) => handleClick(e, section.id)}
          >
            {appearance === 'surfaceLinks' ? (
              section.label
            ) : (
              <span
                className={isActive ? styles.itemLabelActive : underlineLabel}
              >
                {section.label}
              </span>
            )}
          </a>
        );
      })}
    </nav>
  );
};
