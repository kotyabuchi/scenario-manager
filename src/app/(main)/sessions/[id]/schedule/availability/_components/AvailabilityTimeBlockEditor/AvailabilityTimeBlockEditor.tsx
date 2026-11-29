'use client';

import { useEffect, useEffectEvent, useId } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { addMinutes, format } from 'date-fns';
import { ja } from 'date-fns/locale';

import * as sharedStyles from '../styles';
import { formatMinutesLabel } from '../timeBlockPresentation';
import { type TimeBlockEditorValues, timeBlockEditorSchema } from './schema';
import * as styles from './styles';

import { BrowsePanelHeader } from '@/components/blocks/BrowsePanel';
import { Button } from '@/components/elements/button/button';
import {
  calcTimeBlockMinutes,
  THIRTY_MINUTES_MINUTES,
} from '@/lib/availability/timeBlockUtils';

import type { AvailabilityTimeBlockInput } from '../../interface';

type AvailabilityTimeBlockEditorProps = {
  selectedDate: Date | null;
  onAddTimeBlock: (
    timeBlock: AvailabilityTimeBlockInput,
  ) => { ok: true } | { ok: false; message: string };
  disabled?: boolean;
  title?: string;
  titleId?: string;
  variant?: 'submit' | 'confirm';
};

const fields = [
  ['startAt', '開始'],
  ['endAt', '終了'],
] as const;

const toLocalDateTimeValue = (date: Date): string =>
  format(date, "yyyy-MM-dd'T'HH:mm");

const startFromSelectedDate = (selectedDate: Date | null): Date => {
  const base = selectedDate ? new Date(selectedDate) : new Date();
  base.setMinutes(base.getMinutes() < 30 ? 0 : 30, 0, 0);
  if (base.getHours() < 9) {
    base.setHours(9, 0, 0, 0);
  }
  return base;
};

/** 分を最寄りの30分境界に四捨五入する */
const roundToNearest30 = (value: string): string => {
  if (!value) {
    return value;
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  const minutes = date.getMinutes();
  const rounded = minutes < 15 ? 0 : minutes < 45 ? 30 : 60;
  date.setMinutes(rounded, 0, 0);
  return toLocalDateTimeValue(date);
};

export const AvailabilityTimeBlockEditor = ({
  selectedDate,
  onAddTimeBlock,
  disabled = false,
  title = '日程を追加',
  titleId: titleIdProp,
  variant = 'confirm',
}: AvailabilityTimeBlockEditorProps) => {
  const isSubmit = variant === 'submit';
  const id = useId();
  const titleId = titleIdProp ?? `${id}-title`;
  const description = '30分単位 / 日跨ぎ可';
  const selectedDay = selectedDate ? format(selectedDate, 'yyyy-MM-dd') : null;
  const heading =
    isSubmit && selectedDate
      ? `${format(selectedDate, 'M月d日（EEE）', { locale: ja })}に追加`
      : title;

  const {
    control,
    register,
    reset,
    getValues,
    setValue,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<TimeBlockEditorValues>({
    resolver: zodResolver(timeBlockEditorSchema),
    defaultValues: { startAt: '', endAt: '' },
  });
  const [startAt, endAt] = useWatch({ control, name: ['startAt', 'endAt'] });
  const duration = calcTimeBlockMinutes({ startAt, endAt });

  const resetForDay = useEffectEvent((day: string | null) => {
    const start = startFromSelectedDate(day ? selectedDate : null);
    const end = new Date(start);
    end.setHours(start.getHours() + 3);
    reset({
      startAt: toLocalDateTimeValue(start),
      endAt: toLocalDateTimeValue(end),
    });
  });

  useEffect(() => {
    resetForDay(selectedDay);
  }, [selectedDay]);

  const handleShift = (
    field: keyof TimeBlockEditorValues,
    direction: -1 | 1,
  ) => {
    const date = new Date(getValues(field));
    if (!Number.isFinite(date.getTime())) return;

    setValue(
      field,
      toLocalDateTimeValue(
        addMinutes(date, direction * THIRTY_MINUTES_MINUTES),
      ),
    );
    clearErrors();
  };

  const handleAdd = ({ startAt, endAt }: TimeBlockEditorValues) => {
    const result = onAddTimeBlock({
      startAt: new Date(startAt).toISOString(),
      endAt: new Date(endAt).toISOString(),
    });
    if (!result.ok) {
      setError('root', { message: result.message });
    }
  };

  const errorMessage =
    errors.startAt?.message ?? errors.endAt?.message ?? errors.root?.message;

  return (
    <section className={sharedStyles.sectionStack} aria-labelledby={titleId}>
      {isSubmit ? (
        <BrowsePanelHeader
          id={titleId}
          title={heading}
          description={description}
        />
      ) : (
        <div className={sharedStyles.sectionHeader}>
          <h2 id={titleId} className={sharedStyles.sectionTitle}>
            {heading}
          </h2>
          <p className={sharedStyles.helperText}>{description}</p>
        </div>
      )}

      <form
        className={isSubmit ? styles.form : sharedStyles.fieldset}
        onSubmit={handleSubmit(handleAdd)}
        noValidate
      >
        <div className={isSubmit ? styles.fields : sharedStyles.fieldRow}>
          {fields.map(([field, label]) => {
            const inputId = `${id}-${field}`;
            return (
              <div key={field} className={sharedStyles.fieldLabel}>
                <label htmlFor={inputId}>{label}</label>
                <div className={isSubmit ? styles.inputRow : undefined}>
                  <input
                    {...register(field, {
                      onBlur: () =>
                        setValue(field, roundToNearest30(getValues(field))),
                    })}
                    id={inputId}
                    type="datetime-local"
                    className={sharedStyles.input}
                    step={THIRTY_MINUTES_MINUTES * 60}
                    disabled={disabled}
                    aria-invalid={Boolean(errors[field])}
                    aria-describedby={errors[field] ? `${id}-error` : undefined}
                  />
                  {isSubmit ? (
                    <div className={styles.stepButtons}>
                      <Button
                        type="button"
                        variant="subtle"
                        status="secondary"
                        size="sm"
                        disabled={
                          disabled || !(field === 'startAt' ? startAt : endAt)
                        }
                        aria-label={`${label}を30分早める`}
                        onClick={() => handleShift(field, -1)}
                      >
                        30分早める
                      </Button>
                      <Button
                        type="button"
                        variant="subtle"
                        status="secondary"
                        size="sm"
                        disabled={
                          disabled || !(field === 'startAt' ? startAt : endAt)
                        }
                        aria-label={`${label}を30分遅らせる`}
                        onClick={() => handleShift(field, 1)}
                      >
                        30分遅らせる
                      </Button>
                    </div>
                  ) : null}
                </div>
              </div>
            );
          })}
          {isSubmit ? null : (
            <Button
              type="submit"
              status="primary"
              size="md"
              disabled={disabled}
            >
              追加
            </Button>
          )}
        </div>

        {isSubmit && duration > 0 ? (
          <output className={styles.duration}>
            長さ {formatMinutesLabel(duration)}
          </output>
        ) : null}
        {errorMessage ? (
          <p
            id={`${id}-error`}
            role="alert"
            className={sharedStyles.inlineError}
          >
            {errorMessage}
          </p>
        ) : null}
        {isSubmit ? (
          <Button type="submit" status="primary" size="md" disabled={disabled}>
            スケジュールを追加
          </Button>
        ) : null}
      </form>
    </section>
  );
};
