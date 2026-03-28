import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useInsuranceStore } from '../../../store';
import { partnerCareerSchema, type PartnerCareerData } from '../../../schemas/partner-steps';
import { Input } from '../../ui';
import { PercentageInput, CurrencyInput } from '../fields';

export const PartnerCareerStep: React.FC = () => {
  const {
    partnerGehaltsentwicklung,
    partnerRenteneintrittsalter,
    partnerErwarteteRente,
    updateFormData,
  } = useInsuranceStore();

  const {
    register,
    formState: { errors },
    watch,
    setValue,
  } = useForm<PartnerCareerData>({
    resolver: zodResolver(partnerCareerSchema),
    defaultValues: {
      partnerGehaltsentwicklung,
      partnerRenteneintrittsalter,
      partnerErwarteteRente,
    },
    mode: 'onChange',
  });

  useEffect(() => {
    const subscription = watch((data) => {
      updateFormData(data as Partial<PartnerCareerData>);
    });
    return () => subscription.unsubscribe();
  }, [watch, updateFormData]);

  const watchedGehaltsentwicklung = watch('partnerGehaltsentwicklung');
  const watchedErwarteteRente = watch('partnerErwarteteRente');

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">
          Person B – Karriere & Rente
        </h2>
        <p className="mt-2 text-sm text-gray-600">
          Angaben zur beruflichen Entwicklung und Rentenerwartung Ihres Partners / Ihrer Partnerin.
          Sabbatical- und Teilzeitphasen werden über die Lebensleiste geplant.
        </p>
      </div>

      <div className="space-y-6">
        <PercentageInput
          label="Erwartete jährliche Gehaltsentwicklung"
          value={watchedGehaltsentwicklung}
          onChange={(value) => setValue('partnerGehaltsentwicklung', value)}
          error={errors.partnerGehaltsentwicklung?.message}
          min={0}
          max={10}
        />

        <Input
          label="Renteneintrittsalter"
          type="number"
          error={errors.partnerRenteneintrittsalter?.message}
          {...register('partnerRenteneintrittsalter', { valueAsNumber: true })}
          min={55}
          max={70}
        />

        <CurrencyInput
          label="Erwartete monatliche Rente"
          value={watchedErwarteteRente}
          onChange={(value) => setValue('partnerErwarteteRente', value)}
          error={errors.partnerErwarteteRente?.message}
          min={0}
          max={10000}
        />
      </div>
    </div>
  );
};
