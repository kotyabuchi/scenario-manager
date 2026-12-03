'use client';

import { useId } from 'react';
import { type FieldErrors, useFormContext, useWatch } from 'react-hook-form';

import { SESSION_DESCRIPTION_MAX_LENGTH } from '../schema';
import * as styles from './styles';

import { FormField } from '@/components/elements/form-field';
import { Input } from '@/components/elements/input';
import { Textarea } from '@/components/elements/textarea';

import type { SessionFormInput } from '../schema';

type BasicInfoSectionProps = {
  id?: string;
  errors?: FieldErrors<SessionFormInput>;
};

export const BasicInfoSection = ({ id, errors }: BasicInfoSectionProps) => {
  const { register, control } = useFormContext<SessionFormInput>();
  const descriptionValue = useWatch({ name: 'sessionDescription', control });
  const headingId = useId();
  const countId = useId();
  const count = descriptionValue?.length ?? 0;

  return (
    <section
      id={id}
      tabIndex={-1}
      aria-labelledby={headingId}
      className={styles.section}
    >
      <h2 id={headingId} className={styles.sectionHeading}>
        基本情報
      </h2>

      <FormField
        id="sessionName"
        label="セッション名"
        required
        requiredText="必須"
        error={errors?.sessionName}
      >
        <Input
          size="form"
          focusStyle="field"
          id="sessionName"
          aria-label="セッション名"
          aria-required="true"
          aria-invalid={Boolean(errors?.sessionName)}
          {...register('sessionName')}
          placeholder="例: 週末CoC7版セッション"
          maxLength={100}
        />
      </FormField>

      <div>
        <FormField
          id="sessionDescription"
          label="募集文"
          required
          requiredText="必須"
          error={errors?.sessionDescription}
        >
          <Textarea
            focusStyle="field"
            id="sessionDescription"
            aria-label="募集文"
            aria-required="true"
            aria-invalid={Boolean(errors?.sessionDescription)}
            aria-describedby={countId}
            {...register('sessionDescription')}
            placeholder="セッションの概要や参加者への呼びかけを書いてください"
            maxLength={SESSION_DESCRIPTION_MAX_LENGTH}
            rows={4}
          />
        </FormField>
        <p id={countId} className={styles.descriptionCount}>
          {`${count} / ${SESSION_DESCRIPTION_MAX_LENGTH}`}
        </p>
      </div>
    </section>
  );
};
