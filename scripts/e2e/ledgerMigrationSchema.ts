import { z } from 'zod';

import { legacyMigrationSchema } from './legacy';
import { policyMigrationSchema } from './policy';

const sha = z.string().regex(/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/);
export const migrationsSchema = z.strictObject({
  schemaVersion: z.literal(1),
  entries: z.array(
    z.strictObject({
      base: sha,
      policy: z.array(policyMigrationSchema),
      legacy: z.array(legacyMigrationSchema),
    }),
  ),
});

type LedgerMigrations = z.infer<typeof migrationsSchema>;
export type { LedgerMigrations };
