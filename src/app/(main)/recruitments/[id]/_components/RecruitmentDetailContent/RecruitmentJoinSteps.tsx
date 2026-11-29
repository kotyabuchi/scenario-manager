import * as styles from './styles';

const steps = [
  {
    title: '参加を申請',
    description: '参加タイプを選び、必要に応じてGMにメッセージを送ります。',
  },
  {
    title: 'GMが承認',
    description:
      '承認されると、このセッションが『セッション』の参加予定に入ります。',
  },
  {
    title: 'セッションの準備',
    description:
      'キャラクターシートの提出や当日の案内はセッション詳細で確認できます。',
  },
];

type RecruitmentJoinStepsProps = {
  id: string;
  label: string;
  isPending: boolean;
};

/** 申請前と承認待ちで、参加までの流れの現在地を切り替える。 */
export const RecruitmentJoinSteps = ({
  id,
  label,
  isPending,
}: RecruitmentJoinStepsProps) => {
  const current = isPending ? 1 : 0;

  return (
    <section id={id} aria-labelledby={`${id}-title`} className={styles.section}>
      <h2 id={`${id}-title`} className={styles.section_title}>
        {label}
      </h2>
      <ol className={styles.steps_list}>
        {steps.map(({ title, description }, index) => (
          <li
            key={title}
            className={styles.steps_card}
            aria-current={index === current ? 'step' : undefined}
          >
            <span
              className={styles.steps_number({ reached: index <= current })}
            >
              {index < current ? '済' : index + 1}
            </span>
            <div className={styles.steps_copy}>
              <strong>{title}</strong>
              <p>{description}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
};
