import { WarningCircle } from '@phosphor-icons/react/ssr';

import * as styles from './styles';

const WARNING_PREFIX = '登録できません。';

type CreationSubmitNoteProps = {
  /** 登録ボタンの aria-describedby で参照する id */
  id: string;
  message: string;
  isInvalid: boolean;
};

/**
 * 登録の帯の状態の文。
 * 見える文はボタンの説明として常に置き、警告は空で置いておいたライブ領域に入れて読み上げる
 * （ライブ領域を後から差し込むと読み上げられないため）。
 */
export const CreationSubmitNote = ({
  id,
  message,
  isInvalid,
}: CreationSubmitNoteProps) => (
  <>
    <div
      className={styles.creationSubmitNote}
      data-invalid={isInvalid || undefined}
    >
      {isInvalid ? (
        <WarningCircle
          size={18}
          weight="fill"
          aria-hidden="true"
          className={styles.creationSubmitNoteIcon}
        />
      ) : null}
      <span>
        {isInvalid ? <span aria-hidden="true">{WARNING_PREFIX}</span> : null}
        <span id={id}>{message}</span>
      </span>
    </div>
    <output className={styles.creationSubmitAnnouncement}>
      {isInvalid ? `${WARNING_PREFIX}${message}` : null}
    </output>
  </>
);
