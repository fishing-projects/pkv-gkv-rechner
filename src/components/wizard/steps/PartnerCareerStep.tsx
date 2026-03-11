import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useInsuranceStore } from '../../../store';
import { partnerCareerSchema, type PartnerCareerData } from '../../../schemas/partner-steps';
import { Input, Checkbox } from '../../ui';
import { PercentageInput, CurrencyInput, YearPicker } from '../fields';
import { CURRENT_YEAR } from '../../../config/constants';
import type { GeplanteTeilzeit } from '../../../types/personal';

export const PartnerCareerStep: React.FC = () => {
  const {
    partnerGehaltsentwicklung,
    partnerRenteneintrittsalter,
    partnerErwarteteRente,
    partnerGeplanteTeilzeiten,
    partnerSabbaticalGeplant,
    partnerSabbaticalJahr,
    partnerSabbaticalDauerMonate,
    partnerAlter,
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
      partnerGeplanteTeilzeiten,
      partnerSabbaticalGeplant,
      partnerSabbaticalJahr,
      partnerSabbaticalDauerMonate,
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
  const watchedTeilzeiten = watch('partnerGeplanteTeilzeiten');
  const watchedSabbaticalGeplant = watch('partnerSabbaticalGeplant');
  const watchedSabbaticalJahr = watch('partnerSabbaticalJahr');

  const minCareerYear = CURRENT_YEAR;
  const maxCareerYear = CURRENT_YEAR + (67 - partnerAlter);

  const addTeilzeit = () => {
    const newTeilzeit: GeplanteTeilzeit = {
      vonJahr: CURRENT_YEAR + 1,
      bisJahr: CURRENT_YEAR + 2,
      bruttoJahresgehalt: 25000,
    };
    setValue('partnerGeplanteTeilzeiten', [...watchedTeilzeiten, newTeilzeit]);
  };

  const removeTeilzeit = (index: number) => {
    setValue(
      'partnerGeplanteTeilzeiten',
      watchedTeilzeiten.filter((_, i) => i !== index),
    );
  };

  const updateTeilzeit = (index: number, field: keyof GeplanteTeilzeit, value: number) => {
    const updated = watchedTeilzeiten.map((t, i) =>
      i === index ? { ...t, [field]: value } : t,
    );
    setValue('partnerGeplanteTeilzeiten', updated);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">
          Person B – Karriere & Rente
        </h2>
        <p className="mt-2 text-sm text-gray-600">
          Angaben zur beruflichen Entwicklung und Rentenerwartung Ihres Partners / Ihrer Partnerin.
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

        {/* Teilzeiten */}
        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Geplante Teilzeitphasen</h3>
            <p className="text-sm text-gray-600">
              Fügen Sie Zeiträume hinzu, in denen Ihr Partner / Ihre Partnerin mit reduziertem Gehalt arbeiten möchte.
            </p>
          </div>

          {watchedTeilzeiten.map((teilzeit, index) => (
            <div
              key={index}
              className="p-4 bg-gray-50 rounded-lg border border-gray-200 space-y-4"
            >
              <div className="flex items-center justify-between">
                <span className="font-medium text-gray-700">Teilzeit #{index + 1}</span>
                <button
                  type="button"
                  onClick={() => removeTeilzeit(index)}
                  className="text-sm text-red-600 hover:text-red-800"
                >
                  Entfernen
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <YearPicker
                  label="Von Jahr"
                  value={teilzeit.vonJahr}
                  onChange={(value) => updateTeilzeit(index, 'vonJahr', value)}
                  minYear={minCareerYear}
                  maxYear={maxCareerYear}
                />

                <YearPicker
                  label="Bis Jahr"
                  value={teilzeit.bisJahr}
                  onChange={(value) => updateTeilzeit(index, 'bisJahr', value)}
                  minYear={minCareerYear}
                  maxYear={maxCareerYear}
                />

                <CurrencyInput
                  label="Jahresgehalt (brutto)"
                  value={teilzeit.bruttoJahresgehalt}
                  onChange={(value) => updateTeilzeit(index, 'bruttoJahresgehalt', value)}
                  min={0}
                  max={500000}
                />
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={addTeilzeit}
            className="inline-flex items-center px-4 py-2 text-sm font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100"
          >
            + Teilzeit hinzufügen
          </button>
        </div>

        {/* Sabbatical geplant */}
        <div className="space-y-4">
          <Checkbox
            label="Sabbatical geplant"
            description="Plant Ihr Partner / Ihre Partnerin eine längere berufliche Auszeit?"
            {...register('partnerSabbaticalGeplant')}
          />

          {watchedSabbaticalGeplant && (
            <div className="pl-8 space-y-4">
              <YearPicker
                label="Geplantes Jahr des Sabbaticals"
                value={watchedSabbaticalJahr}
                onChange={(value) => setValue('partnerSabbaticalJahr', value)}
                error={errors.partnerSabbaticalJahr?.message}
                minYear={minCareerYear}
                maxYear={maxCareerYear}
              />

              <Input
                label="Dauer in Monaten"
                type="number"
                error={errors.partnerSabbaticalDauerMonate?.message}
                {...register('partnerSabbaticalDauerMonate', { valueAsNumber: true })}
                min={1}
                max={24}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
