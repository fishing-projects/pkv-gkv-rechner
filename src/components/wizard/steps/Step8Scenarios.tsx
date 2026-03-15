import React, { useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { step8Schema, type Step8Data } from '../../../schemas/step8';
import { useInsuranceStore } from '../../../store';
import { Checkbox, StepIntro, EduCard, GlossaryTerm, ContextualAlert } from '../../ui';
import { getScenariosTriggers, hasPkvTendenz } from '../../../engine/eduTriggers';

const Step8Scenarios: React.FC = () => {
  const {
    arbeitslosigkeit,
    aktuelleVersicherung,
    berufsstatus,
    bruttoJahreseinkommen,
    updateFormData,
  } = useInsuranceStore();

  const {
    control,
    handleSubmit,
    watch,
  } = useForm<Step8Data>({
    resolver: zodResolver(step8Schema),
    defaultValues: {
      arbeitslosigkeit,
    },
  });

  // Auto-save to store on form changes
  useEffect(() => {
    const subscription = watch((value) => {
      updateFormData(value as Partial<Step8Data>);
    });
    return () => subscription.unsubscribe();
  }, [watch, updateFormData]);

  // Trigger-Logik
  const pkvTendenz = hasPkvTendenz({ aktuelleVersicherung, berufsstatus, bruttoJahreseinkommen });
  const triggers = getScenariosTriggers({
    arbeitslosigkeit: watch('arbeitslosigkeit') ?? arbeitslosigkeit,
    hasPkvTendenz: pkvTendenz,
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
        text="Das Leben verläuft selten nach Plan. PKV und GKV reagieren auf Lebensereignisse wie Arbeitslosigkeit auf unterschiedliche Weise — beide Systeme haben dabei ihre spezifischen Stärken."
      />

      <ContextualAlert triggers={triggers} />

      <div className="space-y-4">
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
      </div>

      <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <p className="text-sm text-blue-900">
          <strong>Hinweis:</strong> Dieses Szenario wird in die Simulation
          einbezogen, um zu prüfen, wie sich PKV und GKV unter verschiedenen
          Lebensumständen entwickeln würden. Die Berechnungen bleiben
          hypothetisch und dienen als Entscheidungshilfe.
        </p>
      </div>

      <div className="mt-6 space-y-0">
        <EduCard
          title="Arbeitslosigkeit — Auswirkungen auf PKV und GKV"
          shortInfo={
            <span>
              Bei <GlossaryTerm termKey="ALG">ALG I</GlossaryTerm> übernimmt die Bundesagentur den GKV-Beitrag vollständig.
              Bei PKV-Versicherten wird nur ein Zuschuss in Höhe des GKV-Mindestbeitrags gezahlt — die Differenz ist selbst zu tragen.
            </span>
          }
          deepDive="Bei ALG I übernimmt die BA den GKV-Beitrag vollständig. Bei PKV-Versicherten zahlt die BA nur den GKV-Mindestbeitrag (~400–500 €/Monat) — die Differenz zum tatsächlichen PKV-Beitrag ist selbst aufzubringen. Bei längerer Arbeitslosigkeit (Bürgergeld) erfolgt eine Überführung in die GKV — die PKV ruht, aufgebaute Altersrückstellungen bleiben erhalten und können bei Rückkehr in die PKV genutzt werden."
        />
      </div>
    </form>
  );
};

export { Step8Scenarios };
