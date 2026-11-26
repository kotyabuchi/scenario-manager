import { useOptimistic, useState, useTransition } from 'react';

import { useAuthPrompt } from '@/components/blocks/AuthPrompt';

type PreferenceToggleOptions = {
  value: boolean;
  onToggle: () => Promise<void>;
  isLoggedIn: boolean;
  loginMessage: string;
};

/** 保存中は押下状態を先に反映し、失敗時は確定済みの値に戻す。 */
export const usePreferenceToggle = ({
  value,
  onToggle,
  isLoggedIn,
  loginMessage,
}: PreferenceToggleOptions) => {
  const [pressed, setPressed] = useOptimistic(value);
  const [isPending, startTransition] = useTransition();
  const [hasError, setHasError] = useState(false);
  const openAuthPrompt = useAuthPrompt();

  const toggle = () => {
    if (!isLoggedIn) {
      openAuthPrompt({ message: loginMessage });
      return;
    }
    if (isPending) return;

    setHasError(false);
    startTransition(async () => {
      setPressed(!pressed);
      try {
        await onToggle();
      } catch {
        setHasError(true);
      }
    });
  };

  return { pressed, isPending, hasError, toggle };
};
