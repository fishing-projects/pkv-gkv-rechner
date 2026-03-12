import React, { useEffect, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { step8Schema, type Step8Data } from '../../../schemas/step8';
import { useInsuranceStore } from '../../../store';
import { Checkbox, Input, StepIntro, EduCard, GlossaryTerm, ContextualAlert } from '../../ui';
import { getScenariosTriggers, hasPkvTendenz } from '../../../engine/eduTriggers';

const Step8Scenarios: React.FC = () => {
  const {
    gehaltsstagnation,
    arbeitslosigkeit,
    arbeitslosigkeitJahr,
    arbeitslosigkeitDauerMonate,
    scheidung,
    schwereKrankheit,
    aktuelleVersicherung,
    berufsstatus,
    bruttoJahreseinkommen,
    familienstand,
    partnerVersicherung,
    vorerkrankungenKategorien,
    updateFormData,
    alter,
  } = useInsuranceStore();

  const [expertModus, setExpertModus] = useState(false);

  const currentYear = new Date().getFullYear();

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<Step8Data>({
    resolver: zodResolver(step8Schema),
    defaultValues: {
      gehaltsstagnation,
      arbeitslosigkeit,
      arbeitslosigkeitJahr,
      arbeitslosigkeitDauerMonate,
      scheidung,
      schwereKrankheit,
    },
  });

  const watchArbeitslosigkeit = watch('arbeitslosigkeit');

  // Reset arbeitslosigkeit fields if arbeitslosigkeit is unchecked
  useEffect(() => {
    if (!watchArbeitslosigkeit) {
      setValue('arbeitslosigkeitJahr', null);
      setValue('arbeitslosigkeitDauerMonate', 12);
    }
  }, [watchArbeitslosigkeit, setValue]);

  // Auto-save to store on form changes
  useEffect(() => {
    const subscription = watch((value) => {
      updateFormData(value as Partial<Step8Data>);
    });
    return () => subscription.unsubscribe();
  }, [watch, updateFormData]);

  // Trigger-Logik
  const pkvTendenz = hasPkvTendenz({ aktuelleVersicherung, berufsstatus, bruttoJahreseinkommen });
  const watchedScheidung = watch('scheidung') ?? scheidung;
  const watchedSchwereKrankheit = watch('schwereKrankheit') ?? schwereKrankheit;
  const aktiveSzenarienAnzahl = [watchArbeitslosigkeit, watchedScheidung, watchedSchwereKrankheit].filter(Boolean).length;

  const triggers = getScenariosTriggers({
    arbeitslosigkeit: watchArbeitslosigkeit ?? arbeitslosigkeit,
    scheidung: watchedScheidung,
    schwerKrank: watchedSchwereKrankheit,
    partnerFamilienversichert: familienstand !== 'ledig' && partnerVersicherung === 'gkv',
    vorerkrankungenKategorien: vorerkrankungenKategorien ?? [],
    hasPkvTendenz: pkvTendenz,
    aktiveSzenarienAnzahl,
  });

  const onSubmit = (data: Step8Data) => {
    updateFormData(data);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-gray-900">
          Risikoszenarien
        </h2>
        <p className="text-sm text-gray-600">
          Welche Szenarien sollen in die Berechnung einbezogen werden? Dies hilft
          bei der Einschätzung der langfristigen finanziellen Tragbarkeit.
        </p>
      </div>

      <StepIntro
        icon="🛡️"
        text="Das Leben verläuft selten nach Plan. Wie sich PKV und GKV bei Arbeitslosigkeit, Scheidung oder schwerer Krankheit verhalten, unterscheidet sich dramatisch."
      />

      <ContextualAlert triggers={triggers} />

      <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-amber-900">Experten-Modus</p>
          <p className="text-xs text-amber-700 mt-1">
            Aktivieren Sie den Experten-Modus, um individuelle Risikoszenarien zu konfigurieren.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setExpertModus((prev) => !prev)}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2 ${
            expertModus ? 'bg-amber-500' : 'bg-gray-200'
          }`}
          aria-pressed={expertModus}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
              expertModus ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </button>
      </div>

      {expertModus && (
        <div className="space-y-4">
          <Controller
            name="gehaltsstagnation"
            control={control}
            render={({ field }) => (
              <Checkbox
                label="Gehaltsstagnation berücksichtigen"
                description="Szenario: Gehalt steigt nicht oder nur geringfügig über Jahre hinweg"
                checked={field.value}
                onChange={field.onChange}
              />
            )}
          />

          <div className="space-y-3">
            <Controller
              name="arbeitslosigkeit"
              control={control}
              render={({ field }) => (
                <Checkbox
                  label="Mögliche Arbeitslosigkeit berücksichtigen"
                  description="Szenario: Zeitweise Arbeitslosigkeit in der Zukunft"
                  checked={field.value}
                  onChange={field.onChange}
                />
              )}
            />

            {watchArbeitslosigkeit && (
              <div className="ml-8 space-y-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                <Controller
                  name="arbeitslosigkeitJahr"
                  control={control}
                  render={({ field }) => (
                    <Input
                      type="number"
                      label="In welchem Jahr könnte dies eintreten?"
                      tooltip="Jahr, in dem mit Arbeitslosigkeit zu rechnen ist"
                      value={field.value ?? ''}
                      onChange={(e) => {
                        const value = e.target.value;
                        field.onChange(value ? Number(value) : null);
                      }}
                      min={currentYear}
                      max={currentYear + (67 - alter)}
                      error={errors.arbeitslosigkeitJahr?.message}
                      helperText={`Jahr zwischen ${currentYear} und ${currentYear + (67 - alter)}`}
                    />
                  )}
                />

                <Controller
                  name="arbeitslosigkeitDauerMonate"
                  control={control}
                  render={({ field }) => (
                    <Input
                      type="number"
                      label="Voraussichtliche Dauer in Monaten"
                      tooltip="Geschätzte Dauer der Arbeitslosigkeit"
                      value={field.value}
                      onChange={(e) => field.onChange(Number(e.target.value))}
                      min={1}
                      max={36}
                      error={errors.arbeitslosigkeitDauerMonate?.message}
                      helperText="1 bis 36 Monate"
                    />
                  )}
                />
              </div>
            )}
          </div>

          <Controller
            name="scheidung"
            control={control}
            render={({ field }) => (
              <Checkbox
                label="Scheidung/Trennung als Risiko berücksichtigen"
                description="Szenario: Änderung der familiären Situation mit finanziellen Auswirkungen"
                checked={field.value}
                onChange={field.onChange}
              />
            )}
          />

          <Controller
            name="schwereKrankheit"
            control={control}
            render={({ field }) => (
              <Checkbox
                label="Schwere Krankheit als Risiko berücksichtigen"
                description="Szenario: Längere Krankheit mit Einkommensausfall oder höheren Gesundheitskosten"
                checked={field.value}
                onChange={field.onChange}
              />
            )}
          />
        </div>
      )}

      <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <p className="text-sm text-blue-900">
          <strong>Hinweis:</strong> Diese Szenarien werden in die Simulation
          einbezogen, um zu prüfen, wie sich PKV und GKV unter verschiedenen
          Lebensumständen entwickeln würden. Die Berechnungen bleiben aber
          hypothetisch und dienen als Entscheidungshilfe.
        </p>
      </div>

      <div className="mt-6 space-y-0">
        <EduCard
          title="Arbeitslosigkeit — der kritischste PKV-Moment"
          shortInfo={
            <span>
              Wer arbeitslos wird und PKV hat, zahlt den vollen Beitrag aus eigener Tasche —
              das Jobcenter zahlt nur den <GlossaryTerm termKey="ALG">ALG</GlossaryTerm>-Mindestbetrag.
            </span>
          }
          deepDive="Bei ALG I übernimmt die BA den GKV-Beitrag vollständig. Bei PKV-Versicherten zahlt die BA nur den GKV-Mindestbeitrag (~400–500 €/Monat). Die Differenz zum tatsächlichen PKV-Beitrag muss selbst aufgebracht werden. Bei länger andauernder Arbeitslosigkeit (Bürgergeld) wird man in die GKV zwangsüberführt — PKV ruht, Altersrückstellungen bleiben erhalten."
        />
        <EduCard
          title="Scheidung — wenn die Familienversicherung wegfällt"
          shortInfo={
            <span>
              GKV-Mitglieder verlieren bei Scheidung die Familienversicherung sofort.
              Es gibt ein <GlossaryTerm termKey="Sonderkuendigungsrecht">Sonderkündigungsrecht</GlossaryTerm>.
            </span>
          }
          deepDive="Wer über den Partner familienversichert war und sich scheiden lässt, muss sofort eine eigene Versicherung abschließen. Als GKV-Mitglied: unkompliziert. Als früherer PKV-Mitversicherter: kann teuer werden. Im Scheidungsfall gibt es ein PKV-Sonderkündigungsrecht (Frist: 3 Monate)."
        />
        <EduCard
          title="Schwere Krankheit — wer schützt dich besser?"
          shortInfo="Beide Systeme leisten — aber die PKV schneller und umfassender. Die GKV ist das sicherere Netz."
          deepDive="Bei schwerer Erkrankung: PKV bietet sofortige Facharzttermine, Chefarztbehandlung, modernste Methoden (auch Off-Label). GKV: genehmigt teure Behandlungen oft erst nach Antragsverfahren. Aber: In der GKV keine Kündigung oder Aufschlag wegen Krankheit. PKV-Leistungen können nach Vertragsschluss nicht mehr nachträglich verbessert werden (neue Gesundheitsprüfung nötig)."
        />
      </div>
    </form>
  );
};

export { Step8Scenarios };
