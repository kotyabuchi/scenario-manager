import * as styles from '../styles';

import { Card } from '@/components/elements/card/card';

const notices = [
  {
    id: '1',
    title: 'シナプレ管理くん v1.0 リリース',
    text: 'TRPGセッション管理ツールの初版をリリースしました。フィードバックをお待ちしています。',
  },
];

/** ホームに掲載する運営からのお知らせ */
export const SystemNotice = () => {
  return (
    <section className={styles.sidebarSection} aria-label="お知らせ">
      <h2 className={styles.sidebarHeading}>お知らせ</h2>
      {notices.map((notice) => (
        <Card key={notice.id} elevation="flat" padding="md">
          <div className={styles.notice_content}>
            <h3 className={styles.notice_title}>{notice.title}</h3>
            <p className={styles.notice_description}>{notice.text}</p>
          </div>
        </Card>
      ))}
    </section>
  );
};
