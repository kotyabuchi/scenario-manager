import { z } from 'zod';

const list = (value: string) => value.split(',').filter(Boolean);
const page = {
  limit: z.coerce.number().int().min(1).max(100).default(20),
  offset: z.coerce.number().int().min(0).max(10000).default(0),
};
export const upcomingQuerySchema = z.object({
  ...page,
  mode: z.enum(['list', 'next']).default('list'),
  sort: z.enum(['date_asc', 'created_desc']).default('date_asc'),
  group: z.enum(['all', 'scheduled', 'unscheduled']).default('all'),
});
export const historyQuerySchema = z.object({
  ...page,
  sort: z.enum(['date_asc', 'date_desc']).default('date_desc'),
  roles: z
    .string()
    .transform(list)
    .pipe(z.array(z.enum(['keeper', 'player', 'spectator'])))
    .default([]),
  statuses: z
    .string()
    .transform(list)
    .pipe(z.array(z.enum(['completed', 'cancelled'])))
    .default([]),
  systems: z.string().transform(list).default([]),
});
