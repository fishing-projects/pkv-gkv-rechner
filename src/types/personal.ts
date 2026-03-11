export type RechnerModus = 'einzel' | 'paar';
export type Geschlecht = 'maennlich' | 'weiblich' | 'divers';
export type Berufsstatus = 'angestellt' | 'selbststaendig' | 'freiberufler';
export type Familienstand = 'ledig' | 'verheiratet' | 'lebenspartnerschaft' | 'geschieden';
export type VersicherungsStatus = 'gkv' | 'pkv' | 'keine';
export type Gesundheitszustand = 'sehr_gut' | 'gut' | 'eingeschraenkt' | 'chronisch';
export type TariffLevel = 'basis' | 'komfort' | 'premium' | 'individuell';
// BRE-Erwartung: Prozentsatz der Jahre mit Beitragsrückerstattung (10-100%)
export type BreErwartung = number;

export interface Kind {
  alter: number;
  versicherung: VersicherungsStatus;
  inAusbildung: boolean;
}

export interface GeplantesKind {
  geplantesJahr: number;
  elternzeitMonate: number;
  elternzeitPartnerMonate: number;
  teilzeitWaehrendElternzeit: boolean;
  teilzeitProzent: number;
}

export interface GeplanteTeilzeit {
  vonJahr: number;
  bisJahr: number;
  bruttoJahresgehalt: number;
}

export interface ElternzeitPlan {
  kindIndex: number;
  dauerMonate: number;
  partnerDauerMonate: number;
  teilzeit: boolean;
  teilzeitProzent: number;
}

export interface PersonalData {
  alter: number;
  geschlecht: Geschlecht;
  berufsstatus: Berufsstatus;
  bundesland: string;
  bruttoJahreseinkommen: number;
  aktuelleVersicherung: VersicherungsStatus;
}

export interface CareerData {
  gehaltsentwicklung: number;
  renteneintrittsalter: number;
  selbststaendigkeitGeplant: boolean;
  selbststaendigkeitJahr: number | null;
  sabbaticalGeplant: boolean;
  sabbaticalJahr: number | null;
  sabbaticalDauerMonate: number;
  geplanteTeilzeiten: GeplanteTeilzeit[];
}

export interface FamilyData {
  familienstand: Familienstand;
  partnerEinkommen: number;
  partnerVersicherung: VersicherungsStatus;
  partnerErwerbstaetig: boolean;
  heiratGeplant: boolean;
  heiratJahr: number | null;
  bestehendeKinder: Kind[];
}

export interface FamilyPlanningData {
  weitereKinderGeplant: boolean;
  geplanteKinder: GeplantesKind[];
}

export interface HealthData {
  gesundheitszustand: Gesundheitszustand;
  vorerkrankungen: boolean;
  vorerkrankungenKategorien: string[];
  raucher: boolean;
  geplantBehandlungen: boolean;
  breErwartung: BreErwartung;
}

export type BeOption = 'none' | 'option1' | 'option2';

export interface PreferencesData {
  tariffLevel: TariffLevel;
  chefarzt: boolean;
  einzelzimmer: boolean;
  zahnersatzPremium: boolean;
  alternativmedizin: boolean;
  auslandsschutz: boolean;
  schnelleFacharzttermine: number; // Wichtigkeit 1-10
  vorsorgeExtra: number; // Wichtigkeit 1-10
  beOption: BeOption;
  bezSparbeitragMonatlich: number;
  erwarteterBeitragsreduktionAlter: number;
  // Individuelle Tarif-Bausteine (nur bei tariffLevel === 'individuell')
  individuellGrundbetrag: number | null;
  individuellPflegepflichtversicherung: number | null;
  individuellKrankenTagegeld: number | null;
  individuellKurTagegeld: number | null;
  individuellGesetzlicherZuschlag: number | null;
  individuellBeitragsentlastungstarif: number | null;
  individuellBeitragsrueckerstattung: number | null;
}

export interface FinanceData {
  selbstbeteiligung: number;
  risikobereitschaft: number; // 1-10, konstant 5
  erwarteteRente: number;
}

export interface ScenarioConfig {
  gehaltsstagnation: boolean;
  arbeitslosigkeit: boolean;
  arbeitslosigkeitJahr: number | null;
  arbeitslosigkeitDauerMonate: number;
  scheidung: boolean;
  schwereKrankheit: boolean;
}

/** Alle Formulardaten zusammen */
export interface AllFormData {
  personal: PersonalData;
  career: CareerData;
  family: FamilyData;
  familyPlanning: FamilyPlanningData;
  health: HealthData;
  preferences: PreferencesData;
  finance: FinanceData;
  scenario: ScenarioConfig;
}
