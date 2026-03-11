import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useInsuranceStore } from '../../../store';
import { partnerPersonalSchema, type PartnerPersonalData } from '../../../schemas/partner-steps';
import { Input, Select, RadioGroup } from '../../ui';
import { CurrencyInput } from '../fields';
import { BUNDESLAENDER } from '../../../config/bundeslaender';
import type { RadioOption } from '../../ui/RadioGroup';

export const PartnerPersonalStep: React.FC = () => {
  const {
    partnerAlter,
    partnerGeschlecht,
    partnerBerufsstatus,
    partnerBundesland,
    partnerBruttoJahreseinkommen,
    partnerAktuelleVersicherung,
    updateFormData,
  } = useInsuranceStore();

  const {
    register,
    formState: { errors },
    watch,
    setValue,
  } = useForm<PartnerPersonalData>({
    resolver: zodResolver(partnerPersonalSchema),
    defaultValues: {
      partnerAlter,
      partnerGeschlecht,
      partnerBerufsstatus,
      partnerBundesland,
      partnerBruttoJahreseinkommen,
      partnerAktuelleVersicherung,
    },
    mode: 'onChange',
  });

  useEffect(() => {
    const subscription = watch((data) => {
      updateFormData(data as Partial<PartnerPersonalData>);
    });
    return () => subscription.unsubscribe();
  }, [watch, updateFormData]);

  const watchedGeschlecht = watch('partnerGeschlecht');
  const watchedBerufsstatus = watch('partnerBerufsstatus');
  const watchedBruttoJahreseinkommen = watch('partnerBruttoJahreseinkommen');
  const watchedAktuelleVersicherung = watch('partnerAktuelleVersicherung');

  const geschlechtOptions: RadioOption[] = [
    { value: 'maennlich', label: 'Männlich' },
    { value: 'weiblich', label: 'Weiblich' },
    { value: 'divers', label: 'Divers' },
  ];

  const versicherungOptions: RadioOption[] = [
    { value: 'gkv', label: 'GKV', description: 'Gesetzlich krankenversichert' },
    { value: 'pkv', label: 'PKV', description: 'Privat krankenversichert' },
    { value: 'keine', label: 'Familienversichert / Keine', description: 'Mitversichert oder keine eigene Versicherung' },
  ];

  const berufsstatusOptions = [
    { value: '', label: 'Bitte wählen', disabled: true },
    { value: 'angestellt', label: 'Angestellt' },
    { value: 'selbststaendig', label: 'Selbstständig' },
    { value: 'freiberufler', label: 'Freiberufler' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">
          Person B – Persönliche Daten
        </h2>
        <p className="mt-2 text-sm text-gray-600">
          Geben Sie die persönlichen Daten Ihres Partners / Ihrer Partnerin ein.
        </p>
      </div>

      <div className="space-y-6">
        <Input
          label="Alter"
          type="number"
          error={errors.partnerAlter?.message}
          {...register('partnerAlter', { valueAsNumber: true })}
          min={18}
          max={67}
        />

        <RadioGroup
          label="Geschlecht"
          options={geschlechtOptions}
          value={watchedGeschlecht}
          onChange={(value) => setValue('partnerGeschlecht', value as PartnerPersonalData['partnerGeschlecht'])}
          name="partnerGeschlecht"
          error={errors.partnerGeschlecht?.message}
        />

        <Select
          label="Berufsstatus"
          options={berufsstatusOptions}
          error={errors.partnerBerufsstatus?.message}
          {...register('partnerBerufsstatus')}
          value={watchedBerufsstatus}
        />

        <Select
          label="Bundesland"
          options={[
            { value: '', label: 'Bitte wählen', disabled: true },
            ...BUNDESLAENDER,
          ]}
          error={errors.partnerBundesland?.message}
          {...register('partnerBundesland')}
        />

        <CurrencyInput
          label="Bruttojahreseinkommen"
          value={watchedBruttoJahreseinkommen}
          onChange={(value) => setValue('partnerBruttoJahreseinkommen', value)}
          error={errors.partnerBruttoJahreseinkommen?.message}
          min={0}
          max={500000}
        />

        {/* Aktuelle Versicherung (symmetrisch zu Person A — 2A) */}
        <RadioGroup
          label="Aktuelle Krankenversicherung"
          tooltip="Die aktuelle Versicherungsform von Person B ist Ausgangspunkt für die Kostenvergleichsrechnung."
          options={versicherungOptions}
          value={watchedAktuelleVersicherung}
          onChange={(value) => setValue('partnerAktuelleVersicherung', value as PartnerPersonalData['partnerAktuelleVersicherung'])}
          name="partnerAktuelleVersicherung"
          layout="vertical"
          error={errors.partnerAktuelleVersicherung?.message}
        />
      </div>
    </div>
  );
};
