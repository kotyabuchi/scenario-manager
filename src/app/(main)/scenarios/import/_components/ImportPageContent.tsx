'use client';

import { useEffect, useRef, useState } from 'react';

import { parseScenarioUrlAction } from '../actions';
import { ImportScenarioForm } from './ImportScenarioForm';
import { ImportSidebar } from './ImportSidebar';
import { steps } from './ImportSteps';
import * as styles from './styles';
import { UrlInputStep } from './UrlInputStep';

import { creationLayout } from '@/components/blocks/CreationLayout';
import { ScrollArea } from '@/components/elements/scroll-area';

import type { ParsedScenario } from '@/lib/scenario-fetcher';
import type { ScenarioSystem, Tag } from '../../interface';

type ImportPageContentProps = {
  systems: ScenarioSystem[];
  tags: Tag[];
  initialUrl: string | undefined;
};

export const ImportPageContent = ({
  systems,
  tags,
  initialUrl,
}: ImportPageContentProps) => {
  const [parsedData, setParsedData] = useState<ParsedScenario | null>(null);
  const [isAutoParsing, setIsAutoParsing] = useState(false);
  const [autoParseError, setAutoParseError] = useState<string | null>(null);
  const errorRef = useRef<HTMLDivElement>(null);

  // initialUrl がある場合、マウント時に自動解析を実行
  useEffect(() => {
    if (!initialUrl) return;

    const controller = new AbortController();

    const autoParse = async () => {
      setIsAutoParsing(true);
      setAutoParseError(null);

      const result = await parseScenarioUrlAction(initialUrl);

      if (controller.signal.aborted) return;

      setIsAutoParsing(false);

      if (result.success) {
        setParsedData(result.data);
      } else {
        setAutoParseError(result.error.message);
        // エラーバナーにフォーカス（レンダリング完了後）
        requestAnimationFrame(() => errorRef.current?.focus());
      }
    };

    autoParse();

    return () => {
      controller.abort();
    };
  }, [initialUrl]);

  const handleParsed = (data: ParsedScenario) => {
    setParsedData(data);
  };

  const handleBack = () => {
    setParsedData(null);
    setAutoParseError(null);
  };

  const step = parsedData ? 'review' : 'url';
  const currentStepLabel = steps.find(({ id }) => id === step)?.label;

  return (
    <div className={creationLayout.creationShell}>
      <div className={creationLayout.creationGrid}>
        <ImportSidebar step={step} />
        <div className={creationLayout.creationWorkspaceSurface}>
          <div
            className={styles.importWorkspace_stepAnnouncement}
            aria-live="polite"
            aria-atomic="true"
          >
            手順：{currentStepLabel}
          </div>
          <ScrollArea
            key={step}
            className={styles.importWorkspace_scrollArea}
            scrollbar="hidden"
          >
            <div className={styles.importWorkspace_body}>
              {parsedData ? (
                <ImportScenarioForm
                  parsedData={parsedData}
                  systems={systems}
                  tags={tags}
                  onBack={handleBack}
                />
              ) : (
                <UrlInputStep
                  onParsed={handleParsed}
                  initialUrl={initialUrl}
                  isAutoParsing={isAutoParsing}
                  autoParseError={autoParseError}
                  errorRef={errorRef}
                />
              )}
            </div>
          </ScrollArea>
        </div>
      </div>
    </div>
  );
};
