import { z } from 'zod';

export const step8Schema = z.object({
  arbeitslosigkeit: z.boolean(),
});

export type Step8Data = z.infer<typeof step8Schema>;
