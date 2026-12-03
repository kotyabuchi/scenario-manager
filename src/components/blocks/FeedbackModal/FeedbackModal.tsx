'use client';

import {
  useEffect,
  useEffectEvent,
  useId,
  useRef,
  useState,
  useTransition,
} from 'react';
import { useForm } from 'react-hook-form';
import { RadioGroup } from '@ark-ui/react/radio-group';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  ArrowRight,
  ChatCircle,
  Check,
  Lightbulb,
  Monitor,
  Warning,
} from '@phosphor-icons/react/ssr';
import Link from 'next/link';
import { isNil } from 'ramda';

import {
  checkRateLimitAction,
  createFeedbackAction,
  updateFeedbackAction,
} from './actions';
import { type FeedbackFormValues, feedbackFormSchema } from './schema';
import * as styles from './styles';

import { Button } from '@/components/elements/button/button';
import { FieldError } from '@/components/elements/field-error/field-error';
import { FormField } from '@/components/elements/form-field';
import { Input } from '@/components/elements/input';
import { Modal, ModalDismissButton } from '@/components/elements/modal';
import { Textarea } from '@/components/elements/textarea';
import { FeedbackCategories } from '@/db/enum';

import type { ReactNode } from 'react';

const CATEGORY_FIELDS = {
  [FeedbackCategories.BUG.value]: {
    Icon: Warning,
    title: 'どんなことが起きましたか？',
    description: '詳しく教えていただけると助かります',
  },
  [FeedbackCategories.FEATURE.value]: {
    Icon: Lightbulb,
    title: 'どんな機能があると嬉しいですか？',
    description: 'どんな場面で使いたいか教えてください',
  },
  [FeedbackCategories.UI_UX.value]: {
    Icon: Monitor,
    title: 'どこが使いづらいと感じましたか？',
    description: '改善のアイデアがあれば教えてください',
  },
  [FeedbackCategories.OTHER.value]: {
    Icon: ChatCircle,
    title: 'どんなことでもお気軽にどうぞ',
    description: '自由にお書きください',
  },
};

const DEFAULT_VALUES: FeedbackFormValues = {
  category: FeedbackCategories.FEATURE.value,
  title: '',
  description: '',
};

type EditTarget = FeedbackFormValues & { feedbackId: string };

type FeedbackModalProps = {
  open: boolean;
  onOpenChange: (details: { open: boolean }) => void;
  /** 送信が成功したあとに呼ぶ（一覧の再取得など、呼び出し側の後処理） */
  onSuccess?: () => void;
  trigger?: ReactNode;
  editTarget?: EditTarget;
};

export const FeedbackModal = ({
  open,
  onOpenChange,
  onSuccess,
  trigger,
  editTarget,
}: FeedbackModalProps) => {
  const isEditMode = !isNil(editTarget);
  const formId = useId();
  const titleId = `${formId}-title`;
  const descriptionId = `${formId}-description`;
  const publicationNoticeId = `${formId}-publication`;
  const [isPending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isRateLimited, setIsRateLimited] = useState(false);
  const successCloseRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open || isEditMode) return;

    let active = true;
    const check = async () => {
      try {
        const result = await checkRateLimitAction();
        if (active) setIsRateLimited(result.success && result.data.isLimited);
      } catch {
        // レート制限チェックが失敗しても、送信時の判定は有効。
        if (active) setIsRateLimited(false);
      }
    };
    void check();
    return () => {
      active = false;
    };
  }, [open, isEditMode]);

  // 親が毎回新しい関数を渡しても、閉じるタイマーを張り直さないようにする
  const closeAfterEdit = useEffectEvent(() => onOpenChange({ open: false }));

  // 完了の表示に切り替わったら閉じるボタンにフォーカスを移す。編集の完了だけは2秒後に自動で閉じる
  useEffect(() => {
    if (!open || !isSubmitted) return;

    successCloseRef.current?.focus();
    if (!isEditMode) return;

    const timer = setTimeout(closeAfterEdit, 2000);
    return () => clearTimeout(timer);
  }, [open, isSubmitted, isEditMode]);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<FeedbackFormValues>({
    resolver: zodResolver(feedbackFormSchema),
    defaultValues: DEFAULT_VALUES,
  });

  const editCategory = editTarget?.category;
  const editTitle = editTarget?.title;
  const editDescription = editTarget?.description;

  useEffect(() => {
    reset({
      category: editCategory ?? DEFAULT_VALUES.category,
      title: editTitle ?? DEFAULT_VALUES.title,
      description: editDescription ?? DEFAULT_VALUES.description,
    });
  }, [editCategory, editTitle, editDescription, reset]);

  const category = watch('category');
  const placeholders = CATEGORY_FIELDS[category];

  const onSubmit = (data: FeedbackFormValues) => {
    // 送信中に Enter でもう一度送られても、二重に投稿しない
    if (isPending) return;
    setServerError(null);
    const failureMessage = isEditMode
      ? '更新に失敗しました'
      : '送信に失敗しました';

    startTransition(async () => {
      try {
        const result = isEditMode
          ? await updateFeedbackAction(editTarget.feedbackId, data)
          : await createFeedbackAction({
              ...data,
              pageUrl: window.location.href,
              browserInfo: `${navigator.userAgent} | ${window.innerWidth}x${window.innerHeight}`,
            });

        if (!result.success) {
          setServerError(result.error?.message ?? failureMessage);
          return;
        }
      } catch {
        setServerError(failureMessage);
        return;
      }

      setIsSubmitted(true);
      onSuccess?.();
    });
  };

  const handleClose = () => onOpenChange({ open: false });

  const handleExitComplete = () => {
    reset();
    setServerError(null);
    setIsSubmitted(false);
    setIsRateLimited(false);
  };

  const showRateLimit = isRateLimited && !isEditMode && !isSubmitted;
  const footer =
    isSubmitted || showRateLimit ? null : (
      <>
        <ModalDismissButton disabled={isPending} onClick={handleClose}>
          キャンセル
        </ModalDismissButton>
        <Button
          type="submit"
          status="primary"
          loading={isPending}
          loadingText={isEditMode ? '更新中...' : '送信中...'}
          form={formId}
        >
          {isEditMode ? '更新する' : '送信する'}
        </Button>
      </>
    );

  return (
    <Modal
      open={open}
      onOpenChange={(details) => {
        if (!isPending) onOpenChange(details);
      }}
      onExitComplete={handleExitComplete}
      title={isEditMode ? 'フィードバックを編集' : 'フィードバックを送る'}
      trigger={trigger}
      footer={footer}
      mobileSheet
    >
      {isSubmitted ? (
        <div className={styles.completion}>
          <output className={styles.successMessage}>
            <span className={styles.successIcon} aria-hidden="true">
              <Check size={24} weight="bold" />
            </span>
            {isEditMode ? (
              <strong>フィードバックを更新しました。</strong>
            ) : (
              <>
                <strong>
                  ご意見・ご要望をお送りいただきありがとうございます。
                </strong>
                <span>
                  より良いサービス作りに役立てさせていただきます。
                  対応の状況は、投稿の詳細ページで確認できます。
                </span>
              </>
            )}
          </output>
          <Button
            type="button"
            variant="ghost"
            status="secondary"
            ref={successCloseRef}
            onClick={handleClose}
          >
            閉じる
          </Button>
        </div>
      ) : showRateLimit ? (
        <output className={styles.rateLimitMessage}>
          <span>1日のフィードバック投稿上限（10件）に達しました。</span>
          <span>明日またお試しください。</span>
          <Link
            href="/feedback"
            className={styles.feedbackLink}
            onClick={handleClose}
          >
            みんなのフィードバックを見る <ArrowRight size={14} aria-hidden />
          </Link>
        </output>
      ) : (
        <form
          id={formId}
          onSubmit={handleSubmit(onSubmit)}
          className={styles.form}
          noValidate
        >
          {!isNil(serverError) && (
            <div role="alert" className={styles.serverError}>
              {serverError}
            </div>
          )}

          <div>
            <RadioGroup.Root
              aria-label="種類"
              name="category"
              value={category}
              onValueChange={({ value }) => {
                const nextCategory =
                  feedbackFormSchema.shape.category.safeParse(value);
                if (nextCategory.success) {
                  setValue('category', nextCategory.data);
                }
              }}
              className={styles.categoryGrid}
            >
              {Object.values(FeedbackCategories).map(({ value, label }) => {
                const { Icon } = CATEGORY_FIELDS[value];
                return (
                  <RadioGroup.Item
                    key={value}
                    value={value}
                    className={styles.categoryTile}
                  >
                    <Icon
                      size={22}
                      weight={category === value ? 'bold' : 'regular'}
                      aria-hidden="true"
                    />
                    <RadioGroup.ItemText>{label}</RadioGroup.ItemText>
                    <RadioGroup.ItemHiddenInput />
                  </RadioGroup.Item>
                );
              })}
            </RadioGroup.Root>
            <FieldError error={errors.category} />
          </div>

          <FormField
            id={titleId}
            label="タイトル"
            required
            error={errors.title}
          >
            <Input
              id={titleId}
              size="lg"
              focusStyle="field"
              {...register('title')}
              placeholder={placeholders.title}
              maxLength={100}
              required
              aria-invalid={!isNil(errors.title)}
            />
          </FormField>

          <FormField
            id={descriptionId}
            label="詳しく"
            required
            error={errors.description}
          >
            <Textarea
              id={descriptionId}
              focusStyle="field"
              {...register('description')}
              placeholder={placeholders.description}
              rows={5}
              maxLength={2000}
              required
              aria-invalid={!isNil(errors.description)}
              aria-describedby={isEditMode ? undefined : publicationNoticeId}
            />
            {!isEditMode && (
              <div className={styles.notices}>
                <p id={publicationNoticeId}>
                  送ると「みんなのフィードバック」に公開され、ほかの人も投票やコメントができます
                </p>
                <p>現在のページURLやブラウザの情報が自動で送信されます</p>
              </div>
            )}
          </FormField>
        </form>
      )}
    </Modal>
  );
};
