import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { createWizardSlice, type WizardSlice } from './slices/wizard-slice';
import { createFormDataSlice, type FormDataSlice } from './slices/form-data-slice';
import { createCalculationSlice, type CalculationSlice } from './slices/calculation-slice';
import { createUISlice, type UISlice } from './slices/ui-slice';

export type AppStore = WizardSlice & FormDataSlice & CalculationSlice & UISlice;

export const useInsuranceStore = create<AppStore>()(
  devtools(
    persist(
      (...a) => ({
        ...createWizardSlice(...a),
        ...createFormDataSlice(...a),
        ...createCalculationSlice(...a),
        ...createUISlice(...a),
      }),
      {
        name: 'pkv-gkv-rechner',
        partialize: (state) => ({
          // Wizard progress
          currentStep: state.currentStep,
          completedSteps: state.completedSteps,

          // Modus
          rechnerModus: state.rechnerModus,
          modusGewaehlt: state.modusGewaehlt,

          // Step 1
          alter: state.alter,
          geschlecht: state.geschlecht,
          berufsstatus: state.berufsstatus,
          bundesland: state.bundesland,
          bruttoJahreseinkommen: state.bruttoJahreseinkommen,
          aktuelleVersicherung: state.aktuelleVersicherung,

          // Step 2 (inkl. Rente)
          gehaltsentwicklung: state.gehaltsentwicklung,
          renteneintrittsalter: state.renteneintrittsalter,
          selbststaendigkeitGeplant: state.selbststaendigkeitGeplant,
          selbststaendigkeitJahr: state.selbststaendigkeitJahr,
          sabbaticalGeplant: state.sabbaticalGeplant,
          sabbaticalJahr: state.sabbaticalJahr,
          sabbaticalDauerMonate: state.sabbaticalDauerMonate,
          geplanteTeilzeiten: state.geplanteTeilzeiten,
          erwarteteRente: state.erwarteteRente,

          // Step 3
          familienstand: state.familienstand,
          partnerEinkommen: state.partnerEinkommen,
          partnerVersicherung: state.partnerVersicherung,
          partnerErwerbstaetig: state.partnerErwerbstaetig,
          heiratGeplant: state.heiratGeplant,
          heiratJahr: state.heiratJahr,
          bestehendeKinder: state.bestehendeKinder,

          // Step 4
          weitereKinderGeplant: state.weitereKinderGeplant,
          geplanteKinder: state.geplanteKinder,

          // Step 5 (inkl. PKV-Leistungspräferenzen)
          gesundheitszustand: state.gesundheitszustand,
          vorerkrankungen: state.vorerkrankungen,
          vorerkrankungenKategorien: state.vorerkrankungenKategorien,
          raucher: state.raucher,
          geplantBehandlungen: state.geplantBehandlungen,
          breErwartung: state.breErwartung,
          chefarzt: state.chefarzt,
          einzelzimmer: state.einzelzimmer,
          zahnersatzPremium: state.zahnersatzPremium,
          alternativmedizin: state.alternativmedizin,
          auslandsschutz: state.auslandsschutz,
          schnelleFacharzttermine: state.schnelleFacharzttermine,
          vorsorgeExtra: state.vorsorgeExtra,

          // Step 6 - PKV-Tarifwahl
          tariffLevel: state.tariffLevel,
          beOption: state.beOption,
          selbstbeteiligung: state.selbstbeteiligung,
          individuellGrundbetrag: state.individuellGrundbetrag,
          individuellPflegepflichtversicherung: state.individuellPflegepflichtversicherung,
          individuellKrankenTagegeld: state.individuellKrankenTagegeld,
          individuellKurTagegeld: state.individuellKurTagegeld,
          individuellGesetzlicherZuschlag: state.individuellGesetzlicherZuschlag,
          individuellBeitragsentlastungstarif: state.individuellBeitragsentlastungstarif,
          individuellBeitragsrueckerstattung: state.individuellBeitragsrueckerstattung,
          bezSparbeitragMonatlich: state.bezSparbeitragMonatlich,
          erwarteterBeitragsreduktionAlter: state.erwarteterBeitragsreduktionAlter,

          // Step 7 (Szenarien)
          gehaltsstagnation: state.gehaltsstagnation,
          arbeitslosigkeit: state.arbeitslosigkeit,
          arbeitslosigkeitJahr: state.arbeitslosigkeitJahr,
          arbeitslosigkeitDauerMonate: state.arbeitslosigkeitDauerMonate,
          scheidung: state.scheidung,
          schwereKrankheit: state.schwereKrankheit,

          // Partner-Daten
          partnerAlter: state.partnerAlter,
          partnerGeschlecht: state.partnerGeschlecht,
          partnerBerufsstatus: state.partnerBerufsstatus,
          partnerBundesland: state.partnerBundesland,
          partnerBruttoJahreseinkommen: state.partnerBruttoJahreseinkommen,
          partnerAktuelleVersicherung: state.partnerAktuelleVersicherung,
          partnerGehaltsentwicklung: state.partnerGehaltsentwicklung,
          partnerRenteneintrittsalter: state.partnerRenteneintrittsalter,
          partnerGesundheitszustand: state.partnerGesundheitszustand,
          partnerVorerkrankungen: state.partnerVorerkrankungen,
          partnerVorerkrankungenKategorien: state.partnerVorerkrankungenKategorien,
          partnerRaucher: state.partnerRaucher,
          partnerBreErwartung: state.partnerBreErwartung,
          partnerTariffLevel: state.partnerTariffLevel,
          partnerBeOption: state.partnerBeOption,
          partnerSelbstbeteiligung: state.partnerSelbstbeteiligung,
          partnerErwarteteRente: state.partnerErwarteteRente,
          partnerGeplanteTeilzeiten: state.partnerGeplanteTeilzeiten,
          partnerSabbaticalGeplant: state.partnerSabbaticalGeplant,
          partnerSabbaticalJahr: state.partnerSabbaticalJahr,
          partnerSabbaticalDauerMonate: state.partnerSabbaticalDauerMonate,

          // Partner PKV-Leistungspräferenzen
          partnerChefarzt: state.partnerChefarzt,
          partnerEinzelzimmer: state.partnerEinzelzimmer,
          partnerZahnersatzPremium: state.partnerZahnersatzPremium,
          partnerAlternativmedizin: state.partnerAlternativmedizin,
          partnerAuslandsschutz: state.partnerAuslandsschutz,
          partnerSchnelleFacharzttermine: state.partnerSchnelleFacharzttermine,
          partnerVorsorgeExtra: state.partnerVorsorgeExtra,

          // Partner PKV-Tarifwahl individuell
          partnerIndividuellGrundbetrag: state.partnerIndividuellGrundbetrag,
          partnerIndividuellPflegepflichtversicherung: state.partnerIndividuellPflegepflichtversicherung,
          partnerIndividuellKrankenTagegeld: state.partnerIndividuellKrankenTagegeld,
          partnerIndividuellKurTagegeld: state.partnerIndividuellKurTagegeld,
          partnerIndividuellGesetzlicherZuschlag: state.partnerIndividuellGesetzlicherZuschlag,
          partnerIndividuellBeitragsentlastungstarif: state.partnerIndividuellBeitragsentlastungstarif,
          partnerIndividuellBeitragsrueckerstattung: state.partnerIndividuellBeitragsrueckerstattung,
          partnerBezSparbeitragMonatlich: state.partnerBezSparbeitragMonatlich,
          partnerErwarteterBeitragsreduktionAlter: state.partnerErwarteterBeitragsreduktionAlter,
        }),
      },
    ),
    { name: 'PKV-GKV-Rechner', enabled: import.meta.env.DEV },
  ),
);
