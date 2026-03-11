import { z } from 'zod';

export const step1Schema = z.object({
  alter: z
    .number({ message: 'Alter ist erforderlich' })
    .min(18, 'Mindestalter ist 18 Jahre')
    .max(67, 'Maximalalter ist 67 Jahre'),
  geschlecht: z.enum(['maennlich', 'weiblich', 'divers'], {
    message: 'Geschlecht ist erforderlich',
  }),
  berufsstatus: z.enum(['angestellt', 'selbststaendig', 'freiberufler'], {
    message: 'Berufsstatus ist erforderlich',
  }),
  bundesland: z
    .string({ message: 'Bundesland ist erforderlich' })
    .min(1, 'Bundesland ist erforderlich'),
  bruttoJahreseinkommen: z
    .number({ message: 'Bruttojahreseinkommen ist erforderlich' })
    .min(0, 'Einkommen darf nicht negativ sein')
    .max(500000, 'Maximales Einkommen ist 500.000 EUR'),
  aktuelleVersicherung: z.enum(['gkv', 'pkv', 'keine'], {
    message: 'Aktuelle Versicherung ist erforderlich',
  }),
});

export type Step1Data = z.infer<typeof step1Schema>;
