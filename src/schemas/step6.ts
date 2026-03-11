import { z } from 'zod';

const individuellFelder = z.object({
  individuellGrundbetrag: z.number().min(0).max(5000).nullable(),
  individuellPflegepflichtversicherung: z.number().min(0).max(1000).nullable(),
  individuellKrankenTagegeld: z.number().min(0).max(500).nullable(),
  individuellKurTagegeld: z.number().min(0).max(500).nullable(),
  individuellGesetzlicherZuschlag: z.number().min(0).max(500).nullable(),
  individuellBeitragsentlastungstarif: z.number().min(0).max(500).nullable(),
  individuellBeitragsrueckerstattung: z.number().min(0).max(5000).nullable(),
});

export const step6Schema = z.object({
  // Tarifniveau (inkl. neuer Option "individuell")
  tariffLevel: z.enum(['basis', 'komfort', 'premium', 'individuell'], {
    message: 'Tarifniveau ist erforderlich',
  }),

  // Individuelle Tarif-Bausteine (nur bei tariffLevel === 'individuell')
  ...individuellFelder.shape,

  // Selbstbeteiligung als Master-Variable
  selbstbeteiligung: z
    .number({ message: 'Selbstbeteiligung ist erforderlich' })
    .min(0, 'Selbstbeteiligung darf nicht negativ sein')
    .max(5000, 'Maximal 5.000 EUR'),

  // Beitragsentlastungstarif
  beOption: z.enum(['none', 'option1', 'option2']),
  bezSparbeitragMonatlich: z
    .number()
    .min(0, 'Darf nicht negativ sein')
    .max(500, 'Maximal 500 EUR/Monat'),
  erwarteterBeitragsreduktionAlter: z
    .number()
    .min(0, 'Darf nicht negativ sein')
    .max(2000, 'Maximal 2.000 EUR/Monat'),

  // Partner-Felder (nur im Paar-Modus befüllt)
  partnerTariffLevel: z.enum(['basis', 'komfort', 'premium', 'individuell']).optional(),
  partnerIndividuellGrundbetrag: z.number().min(0).max(5000).nullable().optional(),
  partnerIndividuellPflegepflichtversicherung: z.number().min(0).max(1000).nullable().optional(),
  partnerIndividuellKrankenTagegeld: z.number().min(0).max(500).nullable().optional(),
  partnerIndividuellKurTagegeld: z.number().min(0).max(500).nullable().optional(),
  partnerIndividuellGesetzlicherZuschlag: z.number().min(0).max(500).nullable().optional(),
  partnerIndividuellBeitragsentlastungstarif: z.number().min(0).max(500).nullable().optional(),
  partnerIndividuellBeitragsrueckerstattung: z.number().min(0).max(5000).nullable().optional(),
  partnerSelbstbeteiligung: z.number().min(0).max(5000).optional(),
  partnerBeOption: z.enum(['none', 'option1', 'option2']).optional(),
  partnerBezSparbeitragMonatlich: z.number().min(0).max(500).optional(),
  partnerErwarteterBeitragsreduktionAlter: z.number().min(0).max(2000).optional(),
});

export type Step6Data = z.infer<typeof step6Schema>;
