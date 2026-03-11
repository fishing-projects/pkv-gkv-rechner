import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useInsuranceStore } from '../../../store';
import { step1Schema, type Step1Data } from '../../../schemas';
import { Input, Select, RadioGroup } from '../../ui';
import { CurrencyInput } from '../fields';
import { de } from '../../../i18n/de';
import { BUNDESLAENDER } from '../../../config/bundeslaender';
import type { RadioOption } from '../../ui/RadioGroup';

export const Step1PersonalData: React.FC = () => {
  const {
    alter,
    geschlecht,
    berufsstatus,
    bundesland,
    bruttoJahreseinkommen,
    aktuelleVersicherung,
    updateFormData,
  } = useInsuranceStore();

  const {
    register,
    formState: { errors },
    watch,
    setValue,
  } = useForm<Step1Data>({
    resolver: zodResolver(step1Schema),
    defaultValues: {
      alter,
      geschlecht,
      berufsstatus,
      bundesland,
      bruttoJahreseinkommen,
      aktuelleVersicherung,
    },
    mode: 'onChange',
  });

  // Watch all form values and sync to store
  useEffect(() => {
    const subscription = watch((data) => {
      updateFormData(data as Partial<Step1Data>);
    });
    return () => subscription.unsubscribe();
  }, [watch, updateFormData]);

  // Watch specific fields for controlled components
  const watchedGeschlecht = watch('geschlecht');
  const watchedBerufsstatus = watch('berufsstatus');
  const watchedAktuelleVersicherung = watch('aktuelleVersicherung');
  const watchedBruttoJahreseinkommen = watch('bruttoJahreseinkommen');

  // Geschlecht options
  const geschlechtOptions: RadioOption[] = [
    { value: 'maennlich', label: 'Männlich' },
    { value: 'weiblich', label: 'Weiblich' },
    { value: 'divers', label: 'Divers' },
  ];

  // Berufsstatus options
  const berufsstatusOptions = [
    { value: '', label: 'Bitte wählen', disabled: true },
    { value: 'angestellt', label: 'Angestellt' },
    { value: 'selbststaendig', label: 'Selbstständig' },
    { value: 'freiberufler', label: 'Freiberufler' },
  ];

  // Aktuelle Versicherung options
  const aktuelleVersicherungOptions: RadioOption[] = [
    { value: 'gkv', label: 'Gesetzliche KV (GKV)' },
    { value: 'pkv', label: 'Private KV (PKV)' },
    { value: 'keine', label: 'Keine/Andere' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">
          {de.steps.personalData}
        </h2>
        <p className="mt-2 text-sm text-gray-600">
          Bitte geben Sie Ihre persönlichen Daten ein. Diese bilden die Grundlage für die Berechnung.
        </p>
      </div>

      <div className="space-y-6">
        {/* Alter */}
        <Input
          label={de.fields.alter}
          type="number"
          error={errors.alter?.message}
          tooltip={de.tooltips.alter}
          {...register('alter', { valueAsNumber: true })}
          min={18}
          max={67}
        />

        {/* Geschlecht */}
        <RadioGroup
          label={de.fields.geschlecht}
          options={geschlechtOptions}
          value={watchedGeschlecht}
          onChange={(value) => setValue('geschlecht', value as Step1Data['geschlecht'])}
          name="geschlecht"
          error={errors.geschlecht?.message}
        />

        {/* Berufsstatus */}
        <Select
          label={de.fields.berufsstatus}
          options={berufsstatusOptions}
          error={errors.berufsstatus?.message}
          tooltip={de.tooltips.berufsstatus}
          {...register('berufsstatus')}
          value={watchedBerufsstatus}
        />

        {/* Bundesland */}
        <Select
          label={de.fields.bundesland}
          options={[
            { value: '', label: 'Bitte wählen', disabled: true },
            ...BUNDESLAENDER,
          ]}
          error={errors.bundesland?.message}
          {...register('bundesland')}
        />

        {/* Bruttojahreseinkommen */}
        <CurrencyInput
          label={de.fields.bruttoJahreseinkommen}
          value={watchedBruttoJahreseinkommen}
          onChange={(value) => setValue('bruttoJahreseinkommen', value)}
          error={errors.bruttoJahreseinkommen?.message}
          tooltip={de.tooltips.bruttoJahreseinkommen}
          min={0}
          max={500000}
        />

        {/* Aktuelle Versicherung */}
        <RadioGroup
          label={de.fields.aktuelleVersicherung}
          options={aktuelleVersicherungOptions}
          value={watchedAktuelleVersicherung}
          onChange={(value) => setValue('aktuelleVersicherung', value as Step1Data['aktuelleVersicherung'])}
          name="aktuelleVersicherung"
          error={errors.aktuelleVersicherung?.message}
          layout="vertical"
        />
      </div>
    </div>
  );
};
