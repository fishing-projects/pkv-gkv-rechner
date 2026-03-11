import { z } from 'zod';

export const step8Schema = z
  .object({
    gehaltsstagnation: z.boolean(),
    arbeitslosigkeit: z.boolean(),
    arbeitslosigkeitJahr: z.number().nullable(),
    arbeitslosigkeitDauerMonate: z
      .number()
      .min(1, 'Mindestens 1 Monat')
      .max(36, 'Maximal 36 Monate'),
    scheidung: z.boolean(),
    schwereKrankheit: z.boolean(),
  })
  .refine(
    (data) => !data.arbeitslosigkeit || data.arbeitslosigkeitJahr !== null,
    {
      message: 'Jahr der Arbeitslosigkeit ist erforderlich',
      path: ['arbeitslosigkeitJahr'],
    },
  );

export type Step8Data = z.infer<typeof step8Schema>;
