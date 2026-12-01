'use client';

import { useCallback, useEffect, useState } from 'react';
import { isNil } from 'ramda';

import * as styles from './styles';

import { useTwoPaneDetailScroller } from '@/components/blocks/TwoPaneLayout';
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
}: SectionTocProps) => {
  const [autoActive, setAutoActive] = useState<string | undefined>(
    sections[0]?.id,
  );
  const active = activeId ?? autoActive;
  const detailScrollerRef = useTwoPaneDetailScroller();
  const getScrollRoot = useCallback(() => {
    const viewport = detailScrollerRef?.current;
    if (isNil(viewport)) return null;

    const { overflowY } = getComputedStyle(viewport);
    return overflowY === 'auto' || overflowY === 'scroll' ? viewport : null;
  }, [detailScrollerRef]);

  useEffect(() => {
    // 制御モード / セクションなし / IO 非対応環境では何もしない
    if (!isNil(activeId)) return;
    if (sections.length === 0) return;
    if (typeof IntersectionObserver === 'undefined') return;

    const elements = sections
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => !isNil(el));
    if (elements.length === 0) return;

    let timer: ReturnType<typeof setTimeout> | undefined;
    let observer: IntersectionObserver | null = null;
    let observedHeight: number | undefined;
    const updateObserver = () => {
      const root = getScrollRoot();
      const height =
        root?.clientHeight ?? document.documentElement.clientHeight;
      if (observer?.root === root && observedHeight === height) return;

      // rootMargin の % は横幅基準なので、表示領域の上側 30% を高さから求める。
      const bottomMargin = Math.round(height * -0.7);

      observer?.disconnect();
      clearTimeout(timer);
      const visible = new Set<Element>();
      const nextObserver = new IntersectionObserver(
        (entries) => {
          if (observer !== nextObserver) return;
          for (const { isIntersecting, target } of entries) {
            if (isIntersecting) visible.add(target);
            else visible.delete(target);
          }

          // 上側の帯に入った区画のうち最後のものを現在地にする。末尾で上端まで届かない
          // 区画も、帯に入れば前の区画に勝つ。通過するだけの区画は停止後まで切り替えない。
          const next = elements.findLast((element) => visible.has(element))?.id;
          clearTimeout(timer);
          if (isNil(next)) return;
          timer = setTimeout(() => setAutoActive(next), 140);
        },
        {
          root,
          rootMargin: `0px 0px ${bottomMargin}px 0px`,
          threshold: [0, 1],
        },
      );
      observer = nextObserver;
      observedHeight = height;
      for (const el of elements) nextObserver.observe(el);
    };

    updateObserver();
    // コンテナクエリでスクロール領域が変わるため、viewport のサイズ変化を監視する。
    const viewport = detailScrollerRef?.current;
    let resizeObserver: ResizeObserver | undefined;
    if (!isNil(viewport) && typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(updateObserver);
      resizeObserver.observe(viewport);
    }
    window.addEventListener('resize', updateObserver);

    return () => {
      window.removeEventListener('resize', updateObserver);
      resizeObserver?.disconnect();
      observer?.disconnect();
      observer = null;
      clearTimeout(timer);
    };
  }, [sections, activeId, getScrollRoot, detailScrollerRef]);

  if (sections.length === 0) return null;

  const handleClick = (e: React.MouseEvent, id: string) => {
    const el = document.getElementById(id);
    if (isNil(el)) return;

    e.preventDefault();
    const behavior = 'smooth';
    const root = getScrollRoot();
    if (isNil(root)) {
      el.scrollIntoView({ behavior, block: 'start' });
      return;
    }

    // 詳細では scrollIntoView と同じようにセクションのスクロール余白を保つ。
    const marginTop =
      Number.parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
    root.scrollTo({
      top:
        root.scrollTop +
        el.getBoundingClientRect().top -
        root.getBoundingClientRect().top -
        marginTop,
      behavior,
    });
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
