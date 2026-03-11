import type { StateCreator } from 'zustand';
import type {
  Kind,
  GeplantesKind,
  GeplanteTeilzeit,
  AllFormData,
  Geschlecht,
  Berufsstatus,
  Familienstand,
  VersicherungsStatus,
  Gesundheitszustand,
  TariffLevel,
  BeOption,
  BreErwartung,
  RechnerModus,
} from '../../types/personal';

export interface FormDataState {
  // Modus
  rechnerModus: RechnerModus;
  modusGewaehlt: boolean;

  // Step 1 - Personal
  alter: number;
  geschlecht: Geschlecht;
  berufsstatus: Berufsstatus;
  bundesland: string;
  bruttoJahreseinkommen: number;
  aktuelleVersicherung: VersicherungsStatus;

  // Step 2 - Career (inkl. Rente, verschoben von Step7)
  gehaltsentwicklung: number;
  renteneintrittsalter: number;
  selbststaendigkeitGeplant: boolean;
  selbststaendigkeitJahr: number | null;
  sabbaticalGeplant: boolean;
  sabbaticalJahr: number | null;
  sabbaticalDauerMonate: number;
  geplanteTeilzeiten: GeplanteTeilzeit[];
  erwarteteRente: number;

  // Step 3 - Family
  familienstand: Familienstand;
  partnerEinkommen: number;
  partnerVersicherung: VersicherungsStatus;
  partnerErwerbstaetig: boolean;
  heiratGeplant: boolean;
  heiratJahr: number | null;
  bestehendeKinder: Kind[];

  // Step 4 - Family Planning
  weitereKinderGeplant: boolean;
  geplanteKinder: GeplantesKind[];

  // Step 5 - Health (inkl. PKV-Leistungspräferenzen, verschoben von Step6)
  gesundheitszustand: Gesundheitszustand;
  vorerkrankungen: boolean;
  vorerkrankungenKategorien: string[];
  raucher: boolean;
  geplantBehandlungen: boolean;
  breErwartung: BreErwartung;
  chefarzt: boolean;
  einzelzimmer: boolean;
  zahnersatzPremium: boolean;
  alternativmedizin: boolean;
  auslandsschutz: boolean;
  schnelleFacharzttermine: number;
  vorsorgeExtra: number;

  // Step 6 - PKV-Tarifwahl (konsolidiert)
  tariffLevel: TariffLevel;
  beOption: BeOption;
  selbstbeteiligung: number;
  individuellGrundbetrag: number | null;
  individuellPflegepflichtversicherung: number | null;
  individuellKrankenTagegeld: number | null;
  individuellKurTagegeld: number | null;
  individuellGesetzlicherZuschlag: number | null;
  individuellBeitragsentlastungstarif: number | null;
  individuellBeitragsrueckerstattung: number | null;
  bezSparbeitragMonatlich: number;
  erwarteterBeitragsreduktionAlter: number;

  // risikobereitschaft: Konstante 5 (kein eigener Step mehr)
  risikobereitschaft: number;

  // Step 7 - Scenarios
  gehaltsstagnation: boolean;
  arbeitslosigkeit: boolean;
  arbeitslosigkeitJahr: number | null;
  arbeitslosigkeitDauerMonate: number;
  scheidung: boolean;
  schwereKrankheit: boolean;

  // Partner-Daten (Paar-Modus)
  partnerAlter: number;
  partnerGeschlecht: Geschlecht;
  partnerBerufsstatus: Berufsstatus;
  partnerBundesland: string;
  partnerBruttoJahreseinkommen: number;
  partnerAktuelleVersicherung: VersicherungsStatus;
  partnerGehaltsentwicklung: number;
  partnerRenteneintrittsalter: number;
  partnerGesundheitszustand: Gesundheitszustand;
  partnerVorerkrankungen: boolean;
  partnerVorerkrankungenKategorien: string[];
  partnerRaucher: boolean;
  partnerBreErwartung: BreErwartung;
  partnerTariffLevel: TariffLevel;
  partnerBeOption: BeOption;
  partnerSelbstbeteiligung: number;
  partnerErwarteteRente: number;
  partnerGeplanteTeilzeiten: GeplanteTeilzeit[];
  partnerSabbaticalGeplant: boolean;
  partnerSabbaticalJahr: number | null;
  partnerSabbaticalDauerMonate: number;

  // Partner PKV-Leistungspräferenzen (Step 8 / PartnerHealthStep)
  partnerChefarzt: boolean;
  partnerEinzelzimmer: boolean;
  partnerZahnersatzPremium: boolean;
  partnerAlternativmedizin: boolean;
  partnerAuslandsschutz: boolean;
  partnerSchnelleFacharzttermine: number;
  partnerVorsorgeExtra: number;

  // Partner PKV-Tarifwahl individuell (Step 9 / Step6Preferences)
  partnerIndividuellGrundbetrag: number | null;
  partnerIndividuellPflegepflichtversicherung: number | null;
  partnerIndividuellKrankenTagegeld: number | null;
  partnerIndividuellKurTagegeld: number | null;
  partnerIndividuellGesetzlicherZuschlag: number | null;
  partnerIndividuellBeitragsentlastungstarif: number | null;
  partnerIndividuellBeitragsrueckerstattung: number | null;
  partnerBezSparbeitragMonatlich: number;
  partnerErwarteterBeitragsreduktionAlter: number;
}

export interface FormDataSlice extends FormDataState {
  updateFormData: (partial: Partial<FormDataState>) => void;
  addKind: (kind: Kind) => void;
  removeKind: (index: number) => void;
  addGeplanteKind: (kind: GeplantesKind) => void;
  removeGeplanteKind: (index: number) => void;
  addGeplanteTeilzeit: (teilzeit: GeplanteTeilzeit) => void;
  removeGeplanteTeilzeit: (index: number) => void;
  addPartnerGeplanteTeilzeit: (teilzeit: GeplanteTeilzeit) => void;
  removePartnerGeplanteTeilzeit: (index: number) => void;
  getFormDataForCalculation: () => AllFormData;
  getPartnerFormDataForCalculation: () => AllFormData;
  setRechnerModus: (modus: RechnerModus) => void;
}

export const initialFormDataState: FormDataState = {
  // Modus
  rechnerModus: 'einzel',
  modusGewaehlt: false,

  // Step 1
  alter: 30,
  geschlecht: 'maennlich',
  berufsstatus: 'angestellt',
  bundesland: 'Bayern',
  bruttoJahreseinkommen: 60000,
  aktuelleVersicherung: 'gkv',

  // Step 2 (inkl. Rente)
  gehaltsentwicklung: 2.5,
  renteneintrittsalter: 67,
  selbststaendigkeitGeplant: false,
  selbststaendigkeitJahr: null,
  sabbaticalGeplant: false,
  sabbaticalJahr: null,
  sabbaticalDauerMonate: 6,
  geplanteTeilzeiten: [],
  erwarteteRente: 1500,

  // Step 3
  familienstand: 'ledig',
  partnerEinkommen: 0,
  partnerVersicherung: 'gkv',
  partnerErwerbstaetig: false,
  heiratGeplant: false,
  heiratJahr: null,
  bestehendeKinder: [],

  // Step 4
  weitereKinderGeplant: false,
  geplanteKinder: [],

  // Step 5 (inkl. PKV-Leistungspräferenzen)
  gesundheitszustand: 'gut',
  vorerkrankungen: false,
  vorerkrankungenKategorien: [],
  raucher: false,
  geplantBehandlungen: false,
  breErwartung: 80,
  chefarzt: false,
  einzelzimmer: false,
  zahnersatzPremium: false,
  alternativmedizin: false,
  auslandsschutz: false,
  schnelleFacharzttermine: 5,
  vorsorgeExtra: 5,

  // Step 6 - PKV-Tarifwahl
  tariffLevel: 'komfort',
  beOption: 'none' as BeOption,
  selbstbeteiligung: 600,
  individuellGrundbetrag: null,
  individuellPflegepflichtversicherung: null,
  individuellKrankenTagegeld: null,
  individuellKurTagegeld: null,
  individuellGesetzlicherZuschlag: null,
  individuellBeitragsentlastungstarif: null,
  individuellBeitragsrueckerstattung: null,
  bezSparbeitragMonatlich: 0,
  erwarteterBeitragsreduktionAlter: 0,

  // risikobereitschaft: Konstante
  risikobereitschaft: 5,

  // Step 7 (Szenarien)
  gehaltsstagnation: false,
  arbeitslosigkeit: false,
  arbeitslosigkeitJahr: null,
  arbeitslosigkeitDauerMonate: 12,
  scheidung: false,
  schwereKrankheit: false,

  // Partner-Daten
  partnerAlter: 30,
  partnerGeschlecht: 'weiblich',
  partnerBerufsstatus: 'angestellt',
  partnerBundesland: 'Bayern',
  partnerBruttoJahreseinkommen: 45000,
  partnerAktuelleVersicherung: 'gkv',
  partnerGehaltsentwicklung: 2.5,
  partnerRenteneintrittsalter: 67,
  partnerGesundheitszustand: 'gut',
  partnerVorerkrankungen: false,
  partnerVorerkrankungenKategorien: [],
  partnerRaucher: false,
  partnerBreErwartung: 80,
  partnerTariffLevel: 'komfort',
  partnerBeOption: 'none' as BeOption,
  partnerSelbstbeteiligung: 600,
  partnerErwarteteRente: 1200,
  partnerGeplanteTeilzeiten: [],
  partnerSabbaticalGeplant: false,
  partnerSabbaticalJahr: null,
  partnerSabbaticalDauerMonate: 6,

  // Partner PKV-Leistungspräferenzen
  partnerChefarzt: false,
  partnerEinzelzimmer: false,
  partnerZahnersatzPremium: false,
  partnerAlternativmedizin: false,
  partnerAuslandsschutz: false,
  partnerSchnelleFacharzttermine: 5,
  partnerVorsorgeExtra: 5,

  // Partner PKV-Tarifwahl individuell
  partnerIndividuellGrundbetrag: null,
  partnerIndividuellPflegepflichtversicherung: null,
  partnerIndividuellKrankenTagegeld: null,
  partnerIndividuellKurTagegeld: null,
  partnerIndividuellGesetzlicherZuschlag: null,
  partnerIndividuellBeitragsentlastungstarif: null,
  partnerIndividuellBeitragsrueckerstattung: null,
  partnerBezSparbeitragMonatlich: 0,
  partnerErwarteterBeitragsreduktionAlter: 0,
};

export const createFormDataSlice: StateCreator<FormDataSlice, [], [], FormDataSlice> = (set, get) => ({
  ...initialFormDataState,

  updateFormData: (partial: Partial<FormDataState>) => {
    set(partial);
  },

  addKind: (kind: Kind) => {
    set((state) => ({
      bestehendeKinder: [...state.bestehendeKinder, kind],
    }));
  },

  removeKind: (index: number) => {
    set((state) => ({
      bestehendeKinder: state.bestehendeKinder.filter((_, i) => i !== index),
    }));
  },

  addGeplanteKind: (kind: GeplantesKind) => {
    set((state) => ({
      geplanteKinder: [...state.geplanteKinder, kind],
    }));
  },

  removeGeplanteKind: (index: number) => {
    set((state) => ({
      geplanteKinder: state.geplanteKinder.filter((_, i) => i !== index),
    }));
  },

  addGeplanteTeilzeit: (teilzeit: GeplanteTeilzeit) => {
    set((state) => ({
      geplanteTeilzeiten: [...state.geplanteTeilzeiten, teilzeit],
    }));
  },

  removeGeplanteTeilzeit: (index: number) => {
    set((state) => ({
      geplanteTeilzeiten: state.geplanteTeilzeiten.filter((_, i) => i !== index),
    }));
  },

  addPartnerGeplanteTeilzeit: (teilzeit: GeplanteTeilzeit) => {
    set((state) => ({
      partnerGeplanteTeilzeiten: [...state.partnerGeplanteTeilzeiten, teilzeit],
    }));
  },

  removePartnerGeplanteTeilzeit: (index: number) => {
    set((state) => ({
      partnerGeplanteTeilzeiten: state.partnerGeplanteTeilzeiten.filter((_, i) => i !== index),
    }));
  },

  setRechnerModus: (modus: RechnerModus) => {
    set({ rechnerModus: modus, modusGewaehlt: true });
  },

  getFormDataForCalculation: (): AllFormData => {
    const s = get();
    return {
      personal: {
        alter: s.alter,
        geschlecht: s.geschlecht,
        berufsstatus: s.berufsstatus,
        bundesland: s.bundesland,
        bruttoJahreseinkommen: s.bruttoJahreseinkommen,
        aktuelleVersicherung: s.aktuelleVersicherung,
      },
      career: {
        gehaltsentwicklung: s.gehaltsentwicklung,
        renteneintrittsalter: s.renteneintrittsalter,
        selbststaendigkeitGeplant: s.selbststaendigkeitGeplant,
        selbststaendigkeitJahr: s.selbststaendigkeitJahr,
        sabbaticalGeplant: s.sabbaticalGeplant,
        sabbaticalJahr: s.sabbaticalJahr,
        sabbaticalDauerMonate: s.sabbaticalDauerMonate,
        geplanteTeilzeiten: s.geplanteTeilzeiten,
      },
      family: {
        familienstand: s.familienstand,
        partnerEinkommen: s.partnerEinkommen,
        partnerVersicherung: s.partnerVersicherung,
        partnerErwerbstaetig: s.partnerErwerbstaetig,
        heiratGeplant: s.heiratGeplant,
        heiratJahr: s.heiratJahr,
        bestehendeKinder: s.bestehendeKinder,
      },
      familyPlanning: {
        weitereKinderGeplant: s.weitereKinderGeplant,
        geplanteKinder: s.geplanteKinder,
      },
      health: {
        gesundheitszustand: s.gesundheitszustand,
        vorerkrankungen: s.vorerkrankungen,
        vorerkrankungenKategorien: s.vorerkrankungenKategorien,
        raucher: s.raucher,
        geplantBehandlungen: s.geplantBehandlungen,
        breErwartung: s.breErwartung,
      },
      preferences: {
        tariffLevel: s.tariffLevel,
        chefarzt: s.chefarzt,
        einzelzimmer: s.einzelzimmer,
        zahnersatzPremium: s.zahnersatzPremium,
        alternativmedizin: s.alternativmedizin,
        auslandsschutz: s.auslandsschutz,
        schnelleFacharzttermine: s.schnelleFacharzttermine,
        vorsorgeExtra: s.vorsorgeExtra,
        beOption: s.beOption,
        bezSparbeitragMonatlich: s.bezSparbeitragMonatlich,
        erwarteterBeitragsreduktionAlter: s.erwarteterBeitragsreduktionAlter,
        individuellGrundbetrag: s.individuellGrundbetrag,
        individuellPflegepflichtversicherung: s.individuellPflegepflichtversicherung,
        individuellKrankenTagegeld: s.individuellKrankenTagegeld,
        individuellKurTagegeld: s.individuellKurTagegeld,
        individuellGesetzlicherZuschlag: s.individuellGesetzlicherZuschlag,
        individuellBeitragsentlastungstarif: s.individuellBeitragsentlastungstarif,
        individuellBeitragsrueckerstattung: s.individuellBeitragsrueckerstattung,
      },
      finance: {
        selbstbeteiligung: s.selbstbeteiligung,
        risikobereitschaft: s.risikobereitschaft,
        erwarteteRente: s.erwarteteRente,
      },
      scenario: {
        gehaltsstagnation: s.gehaltsstagnation,
        arbeitslosigkeit: s.arbeitslosigkeit,
        arbeitslosigkeitJahr: s.arbeitslosigkeitJahr,
        arbeitslosigkeitDauerMonate: s.arbeitslosigkeitDauerMonate,
        scheidung: s.scheidung,
        schwereKrankheit: s.schwereKrankheit,
      },
    };
  },

  getPartnerFormDataForCalculation: (): AllFormData => {
    const s = get();
    return {
      personal: {
        alter: s.partnerAlter,
        geschlecht: s.partnerGeschlecht,
        berufsstatus: s.partnerBerufsstatus,
        bundesland: s.partnerBundesland,
        bruttoJahreseinkommen: s.partnerBruttoJahreseinkommen,
        aktuelleVersicherung: s.partnerAktuelleVersicherung,
      },
      career: {
        gehaltsentwicklung: s.partnerGehaltsentwicklung,
        renteneintrittsalter: s.partnerRenteneintrittsalter,
        selbststaendigkeitGeplant: false,
        selbststaendigkeitJahr: null,
        sabbaticalGeplant: s.partnerSabbaticalGeplant,
        sabbaticalJahr: s.partnerSabbaticalJahr,
        sabbaticalDauerMonate: s.partnerSabbaticalDauerMonate,
        geplanteTeilzeiten: s.partnerGeplanteTeilzeiten,
      },
      family: {
        familienstand: s.familienstand,
        partnerEinkommen: s.bruttoJahreseinkommen,
        partnerVersicherung: 'gkv', // Wird pro Konstellation ueberschrieben
        partnerErwerbstaetig: true,
        heiratGeplant: false,
        heiratJahr: null,
        bestehendeKinder: s.bestehendeKinder,
      },
      familyPlanning: {
        weitereKinderGeplant: s.weitereKinderGeplant,
        geplanteKinder: s.geplanteKinder,
      },
      health: {
        gesundheitszustand: s.partnerGesundheitszustand,
        vorerkrankungen: s.partnerVorerkrankungen,
        vorerkrankungenKategorien: s.partnerVorerkrankungenKategorien,
        raucher: s.partnerRaucher,
        geplantBehandlungen: false,
        breErwartung: s.partnerBreErwartung,
      },
      preferences: {
        tariffLevel: s.partnerTariffLevel,
        chefarzt: s.partnerChefarzt,
        einzelzimmer: s.partnerEinzelzimmer,
        zahnersatzPremium: s.partnerZahnersatzPremium,
        alternativmedizin: s.partnerAlternativmedizin,
        auslandsschutz: s.partnerAuslandsschutz,
        schnelleFacharzttermine: s.partnerSchnelleFacharzttermine,
        vorsorgeExtra: s.partnerVorsorgeExtra,
        beOption: s.partnerBeOption,
        bezSparbeitragMonatlich: s.partnerBezSparbeitragMonatlich,
        erwarteterBeitragsreduktionAlter: s.partnerErwarteterBeitragsreduktionAlter,
        individuellGrundbetrag: s.partnerIndividuellGrundbetrag,
        individuellPflegepflichtversicherung: s.partnerIndividuellPflegepflichtversicherung,
        individuellKrankenTagegeld: s.partnerIndividuellKrankenTagegeld,
        individuellKurTagegeld: s.partnerIndividuellKurTagegeld,
        individuellGesetzlicherZuschlag: s.partnerIndividuellGesetzlicherZuschlag,
        individuellBeitragsentlastungstarif: s.partnerIndividuellBeitragsentlastungstarif,
        individuellBeitragsrueckerstattung: s.partnerIndividuellBeitragsrueckerstattung,
      },
      finance: {
        selbstbeteiligung: s.partnerSelbstbeteiligung,
        risikobereitschaft: 5,
        erwarteteRente: s.partnerErwarteteRente,
      },
      scenario: {
        gehaltsstagnation: s.gehaltsstagnation,
        arbeitslosigkeit: false,
        arbeitslosigkeitJahr: null,
        arbeitslosigkeitDauerMonate: 12,
        scheidung: false,
        schwereKrankheit: false,
      },
    };
  },
});
