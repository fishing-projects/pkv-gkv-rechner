import { z } from 'zod';

const kindSchema = z.object({
  alter: z
    .number({ message: 'Alter des Kindes ist erforderlich' })
    .min(0, 'Alter darf nicht negativ sein')
    .max(30, 'Maximales Alter ist 30'),
  versicherung: z.enum(['gkv', 'pkv', 'keine']),
  inAusbildung: z.boolean(),
});

export const step3Schema = z
  .object({
    familienstand: z.enum(['ledig', 'verheiratet', 'lebenspartnerschaft', 'geschieden'], {
      message: 'Familienstand ist erforderlich',
    }),
    partnerEinkommen: z
      .number()
      .min(0, 'Einkommen darf nicht negativ sein'),
    partnerVersicherung: z.enum(['gkv', 'pkv', 'keine']),
    partnerErwerbstaetig: z.boolean(),
    heiratGeplant: z.boolean(),
    heiratJahr: z.number().nullable(),
    bestehendeKinder: z.array(kindSchema),
  })
  .refine(
    (data) => !data.heiratGeplant || data.heiratJahr !== null,
    {
      message: 'Geplantes Heiratsjahr ist erforderlich',
      path: ['heiratJahr'],
    },
  );

export type Step3Data = z.infer<typeof step3Schema>;
