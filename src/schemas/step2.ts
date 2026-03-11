import { z } from 'zod';

const geplanteTeilzeitSchema = z
  .object({
    vonJahr: z.number({ message: 'Von-Jahr ist erforderlich' }),
    bisJahr: z.number({ message: 'Bis-Jahr ist erforderlich' }),
    bruttoJahresgehalt: z
      .number({ message: 'Jahresgehalt ist erforderlich' })
      .min(0, 'Gehalt darf nicht negativ sein'),
  })
  .refine((data) => data.vonJahr <= data.bisJahr, {
    message: 'Von-Jahr muss vor oder gleich Bis-Jahr sein',
    path: ['bisJahr'],
  });

export const step2Schema = z
  .object({
    gehaltsentwicklung: z
      .number({ message: 'Gehaltsentwicklung ist erforderlich' })
      .min(0, 'Gehaltsentwicklung darf nicht negativ sein')
      .max(10, 'Maximale Gehaltsentwicklung ist 10%'),
    renteneintrittsalter: z
      .number({ message: 'Renteneintrittsalter ist erforderlich' })
      .min(55, 'Minimales Renteneintrittsalter ist 55')
      .max(70, 'Maximales Renteneintrittsalter ist 70'),
    selbststaendigkeitGeplant: z.boolean(),
    selbststaendigkeitJahr: z.number().nullable(),
    sabbaticalGeplant: z.boolean(),
    sabbaticalJahr: z.number().nullable(),
    sabbaticalDauerMonate: z
      .number()
      .min(1, 'Mindestens 1 Monat')
      .max(24, 'Maximal 24 Monate'),
    geplanteTeilzeiten: z.array(geplanteTeilzeitSchema),
    // Rente: verschoben von Step7 hierher (Person A)
    erwarteteRente: z
      .number({ message: 'Erwartete Rente ist erforderlich' })
      .min(0, 'Rente darf nicht negativ sein')
      .max(10000, 'Maximal 10.000 EUR'),
  })
  .refine(
    (data) => !data.selbststaendigkeitGeplant || data.selbststaendigkeitJahr !== null,
    {
      message: 'Jahr der geplanten Selbststaendigkeit ist erforderlich',
      path: ['selbststaendigkeitJahr'],
    },
  )
  .refine(
    (data) => !data.sabbaticalGeplant || data.sabbaticalJahr !== null,
    {
      message: 'Jahr des geplanten Sabbaticals ist erforderlich',
      path: ['sabbaticalJahr'],
    },
  );

export type Step2Data = z.infer<typeof step2Schema>;
