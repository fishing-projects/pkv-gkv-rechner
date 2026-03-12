import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useInsuranceStore } from '../../../store';
import { step4Schema, type Step4Data } from '../../../schemas';
import { Checkbox, StepIntro, EduCard, GlossaryTerm, ContextualAlert } from '../../ui';
import { ChildrenPlanner } from '../fields';
import { de } from '../../../i18n/de';
import { getFamilyPlanningTriggers, hasPkvTendenz } from '../../../engine/eduTriggers';

export const Step4FamilyPlanning: React.FC = () => {
  const {
    weitereKinderGeplant,
    geplanteKinder,
    aktuelleVersicherung,
    berufsstatus,
    bruttoJahreseinkommen,
    updateFormData,
  } = useInsuranceStore();

  const {
    register,
    formState: { errors },
    watch,
    setValue,
  } = useForm<Step4Data>({
    resolver: zodResolver(step4Schema),
    defaultValues: {
      weitereKinderGeplant,
      geplanteKinder,
    },
    mode: 'onChange',
  });

  // Watch all form values and sync to store
  useEffect(() => {
    const subscription = watch((data) => {
      updateFormData(data as Partial<Step4Data>);
    });
    return () => subscription.unsubscribe();
  }, [watch, updateFormData]);

  // Watch specific fields
  const watchedWeitereKinderGeplant = watch('weitereKinderGeplant');
  const watchedGeplanteKinder = watch('geplanteKinder');

  // Trigger-Logik
  const pkvTendenz = hasPkvTendenz({ aktuelleVersicherung, berufsstatus, bruttoJahreseinkommen });
  const triggers = getFamilyPlanningTriggers({
    geplanteKinderAnzahl: (watchedGeplanteKinder ?? geplanteKinder)?.length ?? 0,
    elternzeitGeplant: (watchedGeplanteKinder ?? geplanteKinder)?.some((k: any) => k.elternzeitMonate > 0) ?? false,
    hasPkvTendenz: pkvTendenz,
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">
          {de.steps.familyPlanning}
        </h2>
        <p className="mt-2 text-sm text-gray-600">
          Familienplanung ist ein entscheidender Faktor bei der Wahl zwischen GKV und PKV. In der GKV sind Kinder kostenlos familienversichert, in der PKV benötigt jedes Kind einen eigenen Tarif.
        </p>
        <div className="mt-3 p-3 bg-orange-50 border border-orange-200 rounded-lg">
          <p className="text-sm text-orange-800">
            <strong>Wichtig:</strong> {de.warnings.kinderwunschPKV}
          </p>
        </div>
      </div>

      <StepIntro
        icon="👶"
        text="Geplante Kinder sind der Faktor mit dem größten finanziellen Hebel im PKV/GKV-Vergleich. Jedes Kind in der PKV kostet extra — in der GKV oft nichts."
      />

      <ContextualAlert triggers={triggers} />

      <div className="space-y-6">
        {/* Weitere Kinder geplant */}
        <Checkbox
          label={de.fields.weitereKinder}
          description="Planen Sie in den nächsten Jahren weitere Kinder?"
          {...register('weitereKinderGeplant')}
        />

        {/* Children Planner - nur wenn Kinder geplant */}
        {watchedWeitereKinderGeplant && (
          <div className="mt-6 p-6 bg-gray-50 rounded-lg">
            <ChildrenPlanner
              geplanteKinder={watchedGeplanteKinder}
              onChange={(kinder) => setValue('geplanteKinder', kinder)}
            />

            {errors.geplanteKinder && (
              <p className="mt-2 text-sm text-[var(--color-danger)]" role="alert">
                {errors.geplanteKinder.message}
              </p>
            )}

            {/* Elternzeit Warning */}
            {watchedGeplanteKinder.some(k => k.elternzeitMonate > 0) && (
              <div className="mt-4 p-3 bg-purple-50 border border-purple-200 rounded-lg">
                <p className="text-sm text-purple-800">
                  <strong>Hinweis:</strong> {de.warnings.elternzeitPKV}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Info box when no children planned */}
        {!watchedWeitereKinderGeplant && (
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800">
              Wenn Sie keine weiteren Kinder planen, entfällt ein wichtiger Vorteil der GKV (kostenlose Familienversicherung). Dies kann die PKV attraktiver machen.
            </p>
          </div>
        )}

        <div className="mt-6 space-y-0">
          <EduCard
            title="Was kostet ein Kind in PKV vs. GKV?"
            shortInfo="In der GKV ist jedes Kind kostenlos mitversichert. In der PKV zahlst du pro Kind einen eigenen Beitrag — für 20 Jahre und länger."
            deepDive="Ein PKV-Kindertarif (Komfort-Niveau) kostet 150–250 €/Monat. Bei zwei Kindern: 300–500 €/Monat zusätzlich. Über 20 Jahre: 72.000–120.000 € allein für zwei Kinder in PKV-Beiträgen. In der GKV: 0 €, solange die Eltern GKV-versichert sind."
          />
          <EduCard
            title="Elternzeit in der PKV — was passiert mit dem Beitrag?"
            shortInfo={
              <span>
                Während der Elternzeit entfällt der <GlossaryTerm termKey="Arbeitgeberzuschuss">Arbeitgeberzuschuss</GlossaryTerm> komplett.
                Du trägst den vollen PKV-Beitrag selbst oder wechselst temporär in den{' '}
                <GlossaryTerm termKey="Basistarif">Basistarif</GlossaryTerm>.
              </span>
            }
            deepDive={
              <span>
                In der Elternzeit entfällt der Arbeitgeberzuschuss vollständig — du zahlst 100 % des PKV-Beitrags aus eigener Tasche.
                Bei 700 €/Monat Beitrag: statt 350 €, plötzlich 700 €. Als GKV-Versicherter bist du während des{' '}
                <GlossaryTerm termKey="Elterngeld">Elterngeld</GlossaryTerm>-Bezugs beitragsfrei, wenn dein Partner GKV hat (
                <GlossaryTerm termKey="BeitragsfreiheitGKV">Beitragsfreiheit in der GKV</GlossaryTerm>
                ). PKV-Versicherte können temporär in den Basistarif wechseln (~400–500 €/Monat).
              </span>
            }
          />
        </div>
      </div>
    </div>
  );
};
