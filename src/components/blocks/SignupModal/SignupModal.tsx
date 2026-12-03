'use client';

import { useEffect, useId, useRef, useState, useTransition } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Check, CheckCircle } from '@phosphor-icons/react/ssr';
import { isNil } from 'ramda';

import { registerUser } from './actions';
import {
  SIGNUP_DETAILS_MAX_LENGTH,
  signupFormSchema,
  signupStep2Schema,
} from './schema';
import * as styles from './styles';

import { Avatar } from '@/components/elements/avatar';
import { Button } from '@/components/elements/button/button';
import { FormField } from '@/components/elements/form-field/form-field';
import { Input } from '@/components/elements/input';
import { Modal, ModalDismissButton } from '@/components/elements/modal';
import { Textarea } from '@/components/elements/textarea';

import type { z } from 'zod';
import type { SignupFormValues, SignupStep2Values } from './schema';

type SignupModalProps = {
  isOpen: boolean;
  onComplete: () => void;
  defaultUserName?: string;
  defaultNickname?: string;
  avatarUrl?: string;
  isCheckingUserName?: boolean;
  userNameAvailable?: boolean;
  initialStep?: 1 | 2 | 3;
  defaultBio?: string;
  defaultFavoriteScenarios?: string;
};

/** 初回ログイン時のプロフィール設定を案内する。 */
export const SignupModal = ({
  isOpen,
  defaultUserName = '',
  defaultNickname = '',
  avatarUrl,
  isCheckingUserName = false,
  userNameAvailable,
  initialStep = 1,
  defaultBio = '',
  defaultFavoriteScenarios = '',
  onComplete,
}: SignupModalProps) => {
  const [step, setStep] = useState(initialStep);
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, startTransition] = useTransition();
  const startRef = useRef<HTMLButtonElement>(null);
  const formId = useId();
  const userNameId = `${formId}-username`;
  const userNameHintId = `${userNameId}-hint`;
  const nicknameId = `${formId}-nickname`;
  const bioId = `${formId}-bio`;
  const bioCountId = `${bioId}-count`;
  const scenariosId = `${formId}-favorite-scenarios`;
  const scenariosCountId = `${scenariosId}-count`;

  const step1Form = useForm<SignupFormValues>({
    resolver: zodResolver(signupFormSchema),
    defaultValues: { userName: defaultUserName, nickname: defaultNickname },
  });
  const step2Form = useForm<
    z.input<typeof signupStep2Schema>,
    unknown,
    SignupStep2Values
  >({
    resolver: zodResolver(signupStep2Schema),
    defaultValues: {
      bio: defaultBio,
      favoriteScenarios: defaultFavoriteScenarios,
    },
  });
  const { setFocus: focusStep1 } = step1Form;
  const { setFocus: focusStep2 } = step2Form;
  const bio = useWatch({ control: step2Form.control, name: 'bio' }) ?? '';
  const favoriteScenarios =
    useWatch({ control: step2Form.control, name: 'favoriteScenarios' }) ?? '';

  useEffect(() => {
    if (!isOpen) return;

    // 初回は Modal がフォーカスし、開いたまま手順が変わった場合はここで移す。
    if (step === 1) focusStep1('userName');
    if (step === 2) focusStep2('bio');
    if (step === 3) startRef.current?.focus();
  }, [focusStep1, focusStep2, isOpen, step]);

  const handleStep1Submit = step1Form.handleSubmit(() => {
    setStep(2);
  });

  const submitProfile = (details?: SignupStep2Values) => {
    if (isSubmitting) return;
    setServerError(null);

    startTransition(async () => {
      try {
        const result = await registerUser({
          ...step1Form.getValues(),
          ...details,
        });
        if (!result.success) {
          setServerError(result.error);
          return;
        }
        setStep(3);
      } catch {
        setServerError('ユーザー登録に失敗しました');
      }
    });
  };

  const handleStep2Submit = step2Form.handleSubmit(submitProfile);
  const handleBack = () => {
    setServerError(null);
    setStep(1);
  };

  const footer =
    step === 3 ? (
      <Button ref={startRef} type="button" w="full" onClick={onComplete}>
        はじめる
      </Button>
    ) : step === 1 ? (
      <Button
        type="submit"
        form={formId}
        suffix={<ArrowRight size={16} aria-hidden />}
      >
        次へ
      </Button>
    ) : (
      <div className={styles.footerButtons}>
        <ModalDismissButton onClick={handleBack} disabled={isSubmitting}>
          戻る
        </ModalDismissButton>
        <div className={styles.footerActions}>
          <ModalDismissButton
            onClick={() => submitProfile()}
            disabled={isSubmitting}
          >
            スキップ
          </ModalDismissButton>
          <Button
            type="submit"
            form={formId}
            loading={isSubmitting}
            loadingText="登録中..."
          >
            登録する
          </Button>
        </div>
      </div>
    );

  return (
    <Modal
      open={isOpen}
      onOpenChange={() => {
        // プロフィール設定は登録が完了するまで続ける。
      }}
      title="プロフィール設定"
      size="md"
      showCloseButton={false}
      closeOnInteractOutside={false}
      closeOnEscape={false}
      initialFocus={step === 3 ? () => startRef.current : 'field'}
      alert={serverError}
      footer={footer}
    >
      {step === 3 ? (
        <output className={styles.completion}>
          <span className={styles.completionIcon} aria-hidden>
            <Check size={32} weight="bold" />
          </span>
          <strong className={styles.completionTitle}>
            登録が完了しました！
          </strong>
          <span>プロフィールはいつでも編集できます</span>
        </output>
      ) : (
        <>
          <ol aria-label="手順" className={styles.steps}>
            <li
              aria-current={step === 1 ? 'step' : undefined}
              className={styles.step}
            >
              <span className={styles.stepCircle({ filled: true })} aria-hidden>
                {step === 1 ? '1' : <Check size={14} weight="bold" />}
              </span>
              基本情報
              {step === 2 && (
                <span className={styles.visuallyHidden}>（済み）</span>
              )}
            </li>
            <li
              aria-current={step === 2 ? 'step' : undefined}
              className={styles.step}
            >
              <span
                className={styles.stepCircle({ filled: step === 2 })}
                aria-hidden
              >
                2
              </span>
              追加情報
            </li>
          </ol>

          {step === 1 ? (
            <form
              id={formId}
              key={step}
              onSubmit={handleStep1Submit}
              className={styles.stepForm}
              noValidate
            >
              <p className={styles.intro}>
                はじめに、あなたのプロフィールを設定しましょう
              </p>
              <Avatar
                {...(avatarUrl ? { src: avatarUrl } : {})}
                alt="アバター"
                size="xl-plus"
              />

              <FormField
                id={userNameId}
                label="ユーザーID"
                required
                requiredText="必須"
                error={step1Form.formState.errors.userName}
              >
                <Input
                  id={userNameId}
                  type="text"
                  size="lg"
                  focusStyle="field"
                  placeholder="例: taro_trpg"
                  required
                  hasError={!isNil(step1Form.formState.errors.userName)}
                  aria-invalid={!isNil(step1Form.formState.errors.userName)}
                  aria-describedby={userNameHintId}
                  {...step1Form.register('userName')}
                />
                <span id={userNameHintId} className={styles.fieldHint}>
                  英数字とアンダースコア（3〜20文字）
                </span>
                {isCheckingUserName ? (
                  <output className={styles.fieldHint}>確認中...</output>
                ) : userNameAvailable === true ? (
                  <output className={styles.usernameStatusAvailable}>
                    <CheckCircle size={14} aria-hidden />
                    使用可能
                  </output>
                ) : userNameAvailable === false ? (
                  <output className={styles.errorText}>
                    このユーザーIDは既に使用されています
                  </output>
                ) : null}
              </FormField>

              <FormField
                id={nicknameId}
                label="表示名"
                required
                requiredText="必須"
                error={step1Form.formState.errors.nickname}
              >
                <Input
                  id={nicknameId}
                  type="text"
                  size="lg"
                  focusStyle="field"
                  placeholder="例: 太郎"
                  required
                  hasError={!isNil(step1Form.formState.errors.nickname)}
                  aria-invalid={!isNil(step1Form.formState.errors.nickname)}
                  {...step1Form.register('nickname')}
                />
              </FormField>
            </form>
          ) : (
            <form
              id={formId}
              key={step}
              onSubmit={handleStep2Submit}
              className={styles.stepForm}
              noValidate
            >
              <div className={styles.optionalIntro}>
                <h3 className={styles.optionalTitle}>追加情報（任意）</h3>
                <p>スキップして後から設定することもできます</p>
              </div>
              <FormField
                id={bioId}
                label="自己紹介（500文字以内）"
                error={step2Form.formState.errors.bio}
              >
                <Textarea
                  id={bioId}
                  rows={3}
                  focusStyle="field"
                  maxLength={SIGNUP_DETAILS_MAX_LENGTH}
                  aria-describedby={bioCountId}
                  aria-invalid={!isNil(step2Form.formState.errors.bio)}
                  placeholder="例: TRPGが大好きです。CoC7版をメインに遊んでいます。"
                  {...step2Form.register('bio')}
                />
                <span id={bioCountId} className={styles.charCounter}>
                  {bio.length} / {SIGNUP_DETAILS_MAX_LENGTH}文字
                </span>
              </FormField>

              <FormField
                id={scenariosId}
                label="好きなシナリオ（500文字以内）"
                error={step2Form.formState.errors.favoriteScenarios}
              >
                <Textarea
                  id={scenariosId}
                  rows={2}
                  focusStyle="field"
                  maxLength={SIGNUP_DETAILS_MAX_LENGTH}
                  aria-describedby={scenariosCountId}
                  aria-invalid={
                    !isNil(step2Form.formState.errors.favoriteScenarios)
                  }
                  placeholder="例: 狂気山脈、悪霊の家"
                  {...step2Form.register('favoriteScenarios')}
                />
                <span id={scenariosCountId} className={styles.charCounter}>
                  {favoriteScenarios.length} / {SIGNUP_DETAILS_MAX_LENGTH}文字
                </span>
              </FormField>
            </form>
          )}
        </>
      )}
    </Modal>
  );
};

export type { SignupModalProps };
