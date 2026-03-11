import { z } from 'zod';

const geplantesKindSchema = z.object({
  geplantesJahr: z
    .number({ message: 'Geplantes Jahr ist erforderlich' })
    .min(new Date().getFullYear(), 'Jahr muss in der Zukunft liegen'),
  elternzeitMonate: z
    .number()
    .min(0, 'Elternzeit darf nicht negativ sein')
    .max(36, 'Maximal 36 Monate'),
  elternzeitPartnerMonate: z
    .number()
    .min(0, 'Elternzeit darf nicht negativ sein')
    .max(36, 'Maximal 36 Monate'),
  teilzeitWaehrendElternzeit: z.boolean(),
  teilzeitProzent: z
    .number()
    .min(10, 'Mindestens 10%')
    .max(90, 'Maximal 90%'),
});

export const step4Schema = z.object({
  weitereKinderGeplant: z.boolean(),
  geplanteKinder: z.array(geplantesKindSchema),
});

export type Step4Data = z.infer<typeof step4Schema>;
