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

  // Beitragsentlastungstarif
  beOption: z.enum(['none', 'option1', 'option2']),

  // Partner-Felder (nur im Paar-Modus befüllt)
  partnerTariffLevel: z.enum(['basis', 'komfort', 'premium', 'individuell']).optional(),
  partnerIndividuellGrundbetrag: z.number().min(0).max(5000).nullable().optional(),
  partnerIndividuellPflegepflichtversicherung: z.number().min(0).max(1000).nullable().optional(),
  partnerIndividuellKrankenTagegeld: z.number().min(0).max(500).nullable().optional(),
  partnerIndividuellKurTagegeld: z.number().min(0).max(500).nullable().optional(),
  partnerIndividuellGesetzlicherZuschlag: z.number().min(0).max(500).nullable().optional(),
  partnerIndividuellBeitragsentlastungstarif: z.number().min(0).max(500).nullable().optional(),
  partnerIndividuellBeitragsrueckerstattung: z.number().min(0).max(5000).nullable().optional(),
  partnerBeOption: z.enum(['none', 'option1', 'option2']).optional(),
});

export type Step6Data = z.infer<typeof step6Schema>;
