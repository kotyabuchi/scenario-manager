import { Clock, Heart, ImageSquare, Users } from '@phosphor-icons/react/ssr';
import Image from 'next/image';
import Link from 'next/link';
import { isNil } from 'ramda';

import { buildScenarioDetailHref } from '../routePaths';
import * as styles from './styles';

import { Tag } from '@/components/elements/Tag';
import { formatPlayerCount, formatPlaytime } from '@/lib/formatters';
import { systemColorStyle } from '@/lib/systemColor';
import { underlineLabel } from '@/styles/interaction';

import type { ScenarioCardProps } from '../interface';

type ScenarioCardDisplayProps = Omit<ScenarioCardProps, 'scenario'> & {
  scenario: Omit<ScenarioCardProps['scenario'], 'scenarioId'> & {
    /** 未登録のプレビューでは省略する。 */
    scenarioId?: ScenarioCardProps['scenario']['scenarioId'];
  };
};

export const ScenarioCard = ({
  scenario,
  listHref,
  titleLevel: Title = 'h2',
}: ScenarioCardDisplayProps) => {
  const { scenarioId } = scenario;
  const isPreview = isNil(scenarioId);
  const tags = scenario.tags
    ? scenario.tags.slice(0, 3)
    : scenario.scenarioTags
      ? scenario.scenarioTags.map((st) => st.tag).slice(0, 3)
      : [];

  const content = (
    <>
      {/* サムネイル */}
      <div className={styles.cardThumbnail}>
        {!isNil(scenario.scenarioImageUrl) ? (
          <Image
            src={scenario.scenarioImageUrl}
            alt=""
            fill
            sizes="(max-width: 768px) 100vw, 280px"
            unoptimized={scenario.scenarioImageUrl.startsWith('blob:')}
            className={styles.cardThumbnailImage}
          />
        ) : (
          <div className={styles.cardThumbnailPlaceholderWithTint}>
            <ImageSquare className={styles.cardThumbnailPlaceholderIcon} />
            <span className={styles.cardThumbnailPlaceholderText}>
              No Image
            </span>
          </div>
        )}

        {/* システム名ラベル（逆角丸カットアウト） */}
        <div className={styles.cardSystemLabel}>
          <span className={styles.cardSystemLabelText}>
            {scenario.system.name}
          </span>
        </div>

        {/* お気に入りボタン */}
        {!isPreview && (
          <div className={styles.cardFavoriteButton}>
            <Heart className={styles.cardFavoriteIcon} />
          </div>
        )}
      </div>

      {/* コンテンツ */}
      <div className={styles.cardContent}>
        {/* シナリオ名 */}
        <Title className={styles.cardTitle}>
          <span className={isPreview ? undefined : underlineLabel}>
            {scenario.name}
          </span>
        </Title>

        {/* メタ情報 */}
        <div className={styles.cardMeta}>
          <div className={styles.cardMetaItem}>
            <Users className={styles.cardMetaIcon} />
            <span>
              {formatPlayerCount(scenario.minPlayer, scenario.maxPlayer)}
            </span>
          </div>
          <div className={styles.cardMetaItem}>
            <Clock className={styles.cardMetaIcon} />
            <span>
              {formatPlaytime(scenario.minPlaytime, scenario.maxPlaytime)}
            </span>
          </div>
        </div>

        {/* タグ */}
        {tags.length > 0 && (
          <div className={styles.cardTags}>
            {tags.map((tag) => (
              <Tag
                key={tag.tagId}
                label={tag.name}
                color={tag.color}
                size="sm"
              />
            ))}
          </div>
        )}

        {/* 概要 */}
        {!isNil(scenario.description) && (
          <p className={styles.cardDescription}>{scenario.description}</p>
        )}
      </div>
    </>
  );

  const systemStyle = systemColorStyle(scenario.system.color);
  if (isPreview) {
    return (
      <article
        className={styles.scenarioCard({ variant: 'preview' })}
        // biome-ignore lint/plugin: DB 由来のシステム色を CSS 変数で注入する
        style={systemStyle}
      >
        {content}
      </article>
    );
  }

  return (
    <Link
      href={buildScenarioDetailHref(scenarioId, listHref)}
      className={styles.scenarioCardLink}
      prefetch={false}
      data-scenario-id={scenarioId}
      // biome-ignore lint/plugin: DB 由来のシステム色を CSS 変数で注入する
      style={systemStyle}
    >
      {content}
    </Link>
  );
};
