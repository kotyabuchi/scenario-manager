import { z } from 'zod';

import { Constants } from '@/db/types';

export const sessionVisibilitySchema = z.enum(
  Constants.public.Enums.session_visibility,
  { message: '公開範囲を選択してください' },
);
