'use client';

import { useEffect, useId, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CaretDown, MagnifyingGlass } from '@phosphor-icons/react/ssr';
import { isNil } from 'ramda';

import { type SearchFormValues, searchFormSchema } from './schema';
import * as styles from './styles';

import { FieldError } from '@/components/elements';
import { Button } from '@/components/elements/button/button';
import {
  DatePicker,
  parseDate,
} from '@/components/elements/date-picker/date-picker';
import { Input } from '@/components/elements/input/input';
import { Select } from '@/components/elements/select/select';
import { SessionPhases } from '@/db/enum';

import type { DatePickerValueChangeDetails } from '@/components/elements/date-picker/date-picker';
import type { ScenarioSystem } from '../../interface';

type SearchPanelProps = {
  systems: ScenarioSystem[];
  selectedSystems: string[];
  selectedPhases: string[];
  dateFrom: string;
  dateTo: string;
  scenarioName: string;
  onSearch: (values: SearchFormValues) => void;
};

const phaseItems = [
  {
    value: SessionPhases.RECRUITING.value,
    label: SessionPhases.RECRUITING.label,
  },
  {
    value: SessionPhases.PREPARATION.value,
    label: SessionPhases.PREPARATION.label,
  },
  {
    value: SessionPhases.IN_PROGRESS.value,
    label: SessionPhases.IN_PROGRESS.label,
  },
  {
    value: SessionPhases.COMPLETED.value,
    label: SessionPhases.COMPLETED.label,
  },
];

/** 日付文字列(YYYY-MM-DD)をArk UI DateValue配列に変換 */
const toDateValue = (dateStr: string) => {
  if (isNil(dateStr) || dateStr === '') return undefined;
  try {
    return [parseDate(dateStr)];
  } catch {
    return undefined;
  }
};

/** DatePickerの値を文字列に変換 */
const fromDateValue = (details: DatePickerValueChangeDetails): string => {
  if (details.valueAsString.length === 0) return '';
  return details.valueAsString[0] ?? '';
};

export const SearchPanel = ({
  systems,
  selectedSystems,
  selectedPhases,
  dateFrom,
  dateTo,
  scenarioName,
  onSearch,
}: SearchPanelProps) => {
  const advancedId = useId();
  const [isExpanded, setIsExpanded] = useState(
    selectedSystems.length > 0 ||
      Boolean(dateFrom || dateTo) ||
      selectedPhases.length !== 2 ||
      !selectedPhases.includes('RECRUITING') ||
      !selectedPhases.includes('PREPARATION'),
  );
  const {
    register,
    handleSubmit,
    control,
    reset,
    watch,
    formState: { errors },
  } = useForm<SearchFormValues>({
    resolver: zodResolver(searchFormSchema),
    defaultValues: {
      systems: selectedSystems,
      phases: selectedPhases,
      dateFrom,
      dateTo,
      q: scenarioName,
    },
  });

  useEffect(() => {
    reset({
      systems: selectedSystems,
      phases: selectedPhases,
      dateFrom,
      dateTo,
      q: scenarioName,
    });
  }, [dateFrom, dateTo, reset, scenarioName, selectedPhases, selectedSystems]);

  const [draftSystems, draftPhases, draftFrom, draftTo] = watch([
    'systems',
    'phases',
    'dateFrom',
    'dateTo',
  ]);
  const filterCount =
    draftSystems.length +
    Number(Boolean(draftFrom)) +
    Number(Boolean(draftTo)) +
    Number(
      draftPhases.length !== 2 ||
        !draftPhases.includes('RECRUITING') ||
        !draftPhases.includes('PREPARATION'),
    );
  const systemItems = systems.map((s) => ({
    label: s.name,
    value: s.systemId,
  }));

  const onSubmit = (data: SearchFormValues) => {
    onSearch(data);
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit, () => setIsExpanded(true))}
      className={styles.searchPanel}
    >
      <label
        htmlFor={`${advancedId}-keyword`}
        className={styles.searchPanel_keywordLabel}
      >
        シナリオ名
      </label>
      <div className={styles.searchPanel_keyword}>
        <MagnifyingGlass size={18} aria-hidden="true" />
        <Input
          id={`${advancedId}-keyword`}
          type="search"
          {...register('q')}
          placeholder="シナリオ名で検索..."
          className={styles.searchPanel_keywordInput}
        />
      </div>
      <button
        type="button"
        className={styles.searchPanel_toggle}
        aria-expanded={isExpanded}
        aria-controls={advancedId}
        onClick={() => setIsExpanded((value) => !value)}
      >
        詳細フィルター
        {filterCount > 0 && (
          <span className={styles.searchPanel_filterCount}>{filterCount}</span>
        )}
        <CaretDown size={16} aria-hidden="true" />
      </button>
      <div id={advancedId} hidden={!isExpanded}>
        <div className={styles.searchPanel_filterHeader}>
          <h2>絞り込み</h2>
          <button
            type="button"
            className={styles.searchPanel_reset}
            onClick={() =>
              reset({
                systems: [],
                phases: ['RECRUITING', 'PREPARATION'],
                dateFrom: '',
                dateTo: '',
                q: '',
              })
            }
          >
            リセット
          </button>
        </div>
        <div className={styles.searchPanel_row}>
          {/* システム: width 200 */}
          <div
            className={`${styles.searchPanel_field} ${styles.searchPanel_systemField}`}
          >
            <span className={styles.searchPanel_label}>システム</span>
            <Controller
              name="systems"
              control={control}
              render={({ field }) => (
                <Select
                  items={systemItems}
                  value={field.value ?? []}
                  onValueChange={(details) => field.onChange(details.value)}
                  placeholder="すべて"
                  multiple
                  variant="form"
                  aria-label="システム"
                />
              )}
            />
          </div>

          {/* 開催日: width 280 */}
          <div
            className={`${styles.searchPanel_field} ${styles.searchPanel_dateField}`}
          >
            <span className={styles.searchPanel_label}>開催日</span>
            <div className={styles.searchPanel_dateRow}>
              <Controller
                name="dateFrom"
                control={control}
                render={({ field }) => (
                  <DatePicker
                    value={toDateValue(field.value ?? '')}
                    onValueChange={(details) =>
                      field.onChange(fromDateValue(details))
                    }
                    placeholder="開始日"
                  />
                )}
              />
              <span className={styles.searchPanel_dateSep}>〜</span>
              <Controller
                name="dateTo"
                control={control}
                render={({ field }) => (
                  <DatePicker
                    value={toDateValue(field.value ?? '')}
                    onValueChange={(details) =>
                      field.onChange(fromDateValue(details))
                    }
                    placeholder="終了日"
                  />
                )}
              />
            </div>
            <FieldError error={errors.dateFrom} />
            <FieldError error={errors.dateTo} />
          </div>

          {/* ステータス: width 160 */}
          <div
            className={`${styles.searchPanel_field} ${styles.searchPanel_statusField}`}
          >
            <span className={styles.searchPanel_label}>ステータス</span>
            <Controller
              name="phases"
              control={control}
              render={({ field }) => (
                <Select
                  items={phaseItems}
                  value={field.value ?? []}
                  onValueChange={(details) => field.onChange(details.value)}
                  placeholder="すべて"
                  multiple
                  variant="form"
                  aria-label="ステータス"
                />
              )}
            />
          </div>
        </div>
      </div>
      <div className={styles.searchPanel_fieldSearchButton}>
        <Button
          type="submit"
          status="primary"
          className={styles.searchPanel_submitButton}
        >
          <MagnifyingGlass size={16} />
          この条件で検索
        </Button>
      </div>
    </form>
  );
};
