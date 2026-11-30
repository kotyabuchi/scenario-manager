'use client';

import { SignIn } from '@phosphor-icons/react/ssr';

import { Button } from '@/components/elements/button/button';
import { useDiscordAuth } from '@/hooks/useDiscordAuth';

type DiscordLoginButtonProps = {
  status?: 'primary' | 'secondary';
};

export const DiscordLoginButton = ({
  status = 'primary',
}: DiscordLoginButtonProps) => {
  const { login } = useDiscordAuth();

  return (
    <Button
      type="button"
      size="lg"
      status={status}
      prefix={<SignIn />}
      onClick={() => login()}
    >
      Discordではじめる
    </Button>
  );
};
