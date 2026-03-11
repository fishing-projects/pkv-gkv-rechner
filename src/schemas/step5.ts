import { z } from 'zod';

export const step5Schema = z.object({
  gesundheitszustand: z.enum(['sehr_gut', 'gut', 'eingeschraenkt', 'chronisch'], {
    message: 'Gesundheitszustand ist erforderlich',
  }),
  vorerkrankungen: z.boolean(),
  vorerkrankungenKategorien: z.array(z.string()),
  raucher: z.boolean(),
  geplantBehandlungen: z.boolean(),
  breErwartung: z
    .number()
    .min(10, 'Mindestens 10%')
    .max(100, 'Maximal 100%')
    .multipleOf(10, 'Muss ein Vielfaches von 10 sein'),

  // PKV-Leistungspräferenzen (verschoben von Step6 hierher — 2C)
  chefarzt: z.boolean(),
  einzelzimmer: z.boolean(),
  zahnersatzPremium: z.boolean(),
  alternativmedizin: z.boolean(),
  auslandsschutz: z.boolean(),
  schnelleFacharzttermine: z
    .number()
    .min(1, 'Mindestens 1')
    .max(10, 'Maximal 10'),
  vorsorgeExtra: z
    .number()
    .min(1, 'Mindestens 1')
    .max(10, 'Maximal 10'),
});

export type Step5Data = z.infer<typeof step5Schema>;
