import { z } from 'zod';

export const partnerPersonalSchema = z.object({
  partnerAlter: z
    .number({ message: 'Alter ist erforderlich' })
    .min(18, 'Mindestalter ist 18 Jahre')
    .max(67, 'Maximalalter ist 67 Jahre'),
  partnerGeschlecht: z.enum(['maennlich', 'weiblich', 'divers'], {
    message: 'Geschlecht ist erforderlich',
  }),
  partnerBerufsstatus: z.enum(['angestellt', 'selbststaendig', 'freiberufler'], {
    message: 'Berufsstatus ist erforderlich',
  }),
  partnerBundesland: z
    .string({ message: 'Bundesland ist erforderlich' })
    .min(1, 'Bundesland ist erforderlich'),
  partnerBruttoJahreseinkommen: z
    .number({ message: 'Bruttojahreseinkommen ist erforderlich' })
    .min(0, 'Einkommen darf nicht negativ sein')
    .max(500000, 'Maximales Einkommen ist 500.000 EUR'),
  // Symmetrisch zu Person A (2A)
  partnerAktuelleVersicherung: z.enum(['gkv', 'pkv', 'keine'], {
    message: 'Versicherungsstatus ist erforderlich',
  }),
});

export type PartnerPersonalData = z.infer<typeof partnerPersonalSchema>;

const partnerTeilzeitSchema = z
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

export const partnerCareerSchema = z
  .object({
    partnerGehaltsentwicklung: z
      .number({ message: 'Gehaltsentwicklung ist erforderlich' })
      .min(0, 'Gehaltsentwicklung darf nicht negativ sein')
      .max(10, 'Maximale Gehaltsentwicklung ist 10%'),
    partnerRenteneintrittsalter: z
      .number({ message: 'Renteneintrittsalter ist erforderlich' })
      .min(55, 'Minimales Renteneintrittsalter ist 55')
      .max(70, 'Maximales Renteneintrittsalter ist 70'),
    partnerErwarteteRente: z
      .number({ message: 'Erwartete Rente ist erforderlich' })
      .min(0, 'Rente darf nicht negativ sein')
      .max(10000, 'Maximale Rente ist 10.000 EUR'),
    partnerGeplanteTeilzeiten: z.array(partnerTeilzeitSchema),
    partnerSabbaticalGeplant: z.boolean(),
    partnerSabbaticalJahr: z.number().nullable(),
    partnerSabbaticalDauerMonate: z
      .number()
      .min(1, 'Mindestens 1 Monat')
      .max(24, 'Maximal 24 Monate'),
  })
  .refine(
    (data) => !data.partnerSabbaticalGeplant || data.partnerSabbaticalJahr !== null,
    {
      message: 'Jahr des geplanten Sabbaticals ist erforderlich',
      path: ['partnerSabbaticalJahr'],
    },
  );

export type PartnerCareerData = z.infer<typeof partnerCareerSchema>;

export const partnerHealthSchema = z.object({
  partnerGesundheitszustand: z.enum(['sehr_gut', 'gut', 'eingeschraenkt', 'chronisch'], {
    message: 'Gesundheitszustand ist erforderlich',
  }),
  partnerVorerkrankungen: z.boolean(),
  partnerVorerkrankungenKategorien: z.array(z.string()),
  partnerRaucher: z.boolean(),
  partnerBreErwartung: z
    .number()
    .min(10, 'Mindestens 10%')
    .max(100, 'Maximal 100%')
    .multipleOf(10, 'Muss ein Vielfaches von 10 sein'),
  // PKV-Leistungspräferenzen Person B
  partnerChefarzt: z.boolean(),
  partnerEinzelzimmer: z.boolean(),
  partnerZahnersatzPremium: z.boolean(),
  partnerAlternativmedizin: z.boolean(),
  partnerAuslandsschutz: z.boolean(),
  partnerSchnelleFacharzttermine: z.number().min(1).max(10),
  partnerVorsorgeExtra: z.number().min(1).max(10),
});

export type PartnerHealthData = z.infer<typeof partnerHealthSchema>;
