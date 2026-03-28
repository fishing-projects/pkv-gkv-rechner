import { z } from 'zod';

export const step2Schema = z.object({
  gehaltsentwicklung: z
    .number({ message: 'Gehaltsentwicklung ist erforderlich' })
    .min(0, 'Gehaltsentwicklung darf nicht negativ sein')
    .max(10, 'Maximale Gehaltsentwicklung ist 10%'),
  renteneintrittsalter: z
    .number({ message: 'Renteneintrittsalter ist erforderlich' })
    .min(55, 'Minimales Renteneintrittsalter ist 55')
    .max(70, 'Maximales Renteneintrittsalter ist 70'),
  // Rente: verschoben von Step7 hierher (Person A)
  erwarteteRente: z
    .number({ message: 'Erwartete Rente ist erforderlich' })
    .min(0, 'Rente darf nicht negativ sein')
    .max(10000, 'Maximal 10.000 EUR'),
  // KVdR-Voraussetzung (9/10-Regel)
  erfuelltKVdR: z.boolean(),
  // Sonstige Einkünfte im Rentenalter
  sonstigeEinkuenfteRente: z
    .number()
    .min(0, 'Darf nicht negativ sein')
    .max(10000, 'Maximal 10.000 EUR'),
});

export type Step2Data = z.infer<typeof step2Schema>;
