import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useInsuranceStore } from '../../../store';
import { step4Schema, type Step4Data } from '../../../schemas';
import { Checkbox } from '../../ui';
import { ChildrenPlanner } from '../fields';
import { de } from '../../../i18n/de';

export const Step4FamilyPlanning: React.FC = () => {
  const {
    weitereKinderGeplant,
    geplanteKinder,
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
      </div>
    </div>
  );
};
