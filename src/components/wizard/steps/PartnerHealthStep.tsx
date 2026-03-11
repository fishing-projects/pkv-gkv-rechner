import React, { useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { partnerHealthSchema, type PartnerHealthData } from '../../../schemas/partner-steps';
import { useInsuranceStore } from '../../../store';
import { RadioGroup, Checkbox, Slider } from '../../ui';
import type { RadioOption } from '../../ui/RadioGroup';

const HEALTH_OPTIONS: RadioOption[] = [
  { value: 'sehr_gut', label: 'Sehr gut', description: 'Keine gesundheitlichen Einschränkungen' },
  { value: 'gut', label: 'Gut', description: 'Gelegentlich kleinere Beschwerden' },
  { value: 'eingeschraenkt', label: 'Eingeschränkt', description: 'Regelmäßige Behandlungen erforderlich' },
  { value: 'chronisch', label: 'Chronisch erkrankt', description: 'Dauerhafte medizinische Betreuung' },
];

const VORERKRANKUNGEN_KATEGORIEN = [
  { value: 'herz-kreislauf', label: 'Herz-Kreislauf' },
  { value: 'diabetes', label: 'Diabetes' },
  { value: 'ruecken-gelenke', label: 'Rücken/Gelenke' },
  { value: 'psyche', label: 'Psyche' },
  { value: 'sonstige', label: 'Sonstige' },
] as const;

const PartnerHealthStep: React.FC = () => {
  const {
    partnerGesundheitszustand,
    partnerVorerkrankungen,
    partnerVorerkrankungenKategorien,
    partnerRaucher,
    partnerBreErwartung,
    partnerChefarzt,
    partnerEinzelzimmer,
    partnerZahnersatzPremium,
    partnerAlternativmedizin,
    partnerAuslandsschutz,
    partnerSchnelleFacharzttermine,
    partnerVorsorgeExtra,
    updateFormData,
  } = useInsuranceStore();

  const {
    control,
    watch,
    setValue,
    formState: { errors },
  } = useForm<PartnerHealthData>({
    resolver: zodResolver(partnerHealthSchema),
    defaultValues: {
      partnerGesundheitszustand,
      partnerVorerkrankungen,
      partnerVorerkrankungenKategorien,
      partnerRaucher,
      partnerBreErwartung,
      partnerChefarzt,
      partnerEinzelzimmer,
      partnerZahnersatzPremium,
      partnerAlternativmedizin,
      partnerAuslandsschutz,
      partnerSchnelleFacharzttermine,
      partnerVorsorgeExtra,
    },
  });

  const watchVorerkrankungen = watch('partnerVorerkrankungen');
  const watchKategorien = watch('partnerVorerkrankungenKategorien');

  useEffect(() => {
    if (!watchVorerkrankungen && watchKategorien.length > 0) {
      setValue('partnerVorerkrankungenKategorien', []);
    }
  }, [watchVorerkrankungen, watchKategorien.length, setValue]);

  useEffect(() => {
    const subscription = watch((value) => {
      updateFormData(value as Partial<PartnerHealthData>);
    });
    return () => subscription.unsubscribe();
  }, [watch, updateFormData]);

  const handleKategorieToggle = (kategorie: string, checked: boolean) => {
    const current = watchKategorien;
    return checked
      ? [...current, kategorie]
      : current.filter((k) => k !== kategorie);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">
          Person B – Gesundheit
        </h2>
        <p className="mt-2 text-sm text-gray-600">
          Gesundheitsdaten Ihres Partners / Ihrer Partnerin. PKV-Tarifwahl gilt gemeinsam (Step „PKV-Tarifwahl").
        </p>
      </div>

      <Controller
        name="partnerGesundheitszustand"
        control={control}
        render={({ field }) => (
          <RadioGroup
            label="Gesundheitszustand"
            options={HEALTH_OPTIONS}
            value={field.value}
            onChange={field.onChange}
            name="partnerGesundheitszustand"
            layout="vertical"
            error={errors.partnerGesundheitszustand?.message}
          />
        )}
      />

      <Controller
        name="partnerVorerkrankungen"
        control={control}
        render={({ field }) => (
          <Checkbox
            label="Vorerkrankungen vorhanden"
            description="Bestehende oder frühere Erkrankungen"
            checked={field.value}
            onChange={field.onChange}
          />
        )}
      />

      {watchVorerkrankungen && (
        <div className="ml-8 space-y-3">
          <p className="text-sm font-medium text-gray-700">Kategorien der Vorerkrankungen:</p>
          <Controller
            name="partnerVorerkrankungenKategorien"
            control={control}
            render={({ field }) => (
              <div className="space-y-2">
                {VORERKRANKUNGEN_KATEGORIEN.map((kat) => (
                  <Checkbox
                    key={kat.value}
                    label={kat.label}
                    checked={field.value.includes(kat.value)}
                    onChange={(e) => {
                      field.onChange(handleKategorieToggle(kat.value, e.target.checked));
                    }}
                  />
                ))}
              </div>
            )}
          />
        </div>
      )}

      <Controller
        name="partnerRaucher"
        control={control}
        render={({ field }) => (
          <Checkbox
            label="Raucher/in"
            description="Kann zu höheren PKV-Beiträgen führen"
            checked={field.value}
            onChange={field.onChange}
          />
        )}
      />

      <Controller
        name="partnerBreErwartung"
        control={control}
        render={({ field }) => (
          <Slider
            label="BRE-Erwartung (Beitragsrückerstattung)"
            tooltip="Wie oft erwarten Sie, leistungsfrei zu sein?"
            min={10}
            max={100}
            step={10}
            value={field.value}
            onChange={field.onChange}
            formatValue={(v) => `${v}%`}
          />
        )}
      />

      {/* PKV-Leistungspräferenzen Person B */}
      <div className="border-t border-gray-200 pt-6 mt-2">
        <h3 className="text-lg font-semibold text-gray-900 mb-1">PKV-Leistungspräferenzen</h3>
        <p className="text-sm text-gray-600 mb-4">
          Welche Zusatzleistungen sind für Person B wichtig?
        </p>

        <div className="space-y-3">
          <Controller
            name="partnerChefarzt"
            control={control}
            render={({ field }) => (
              <Checkbox
                label="Chefarztbehandlung"
                description="Behandlung durch den leitenden Arzt im Krankenhaus"
                checked={field.value}
                onChange={field.onChange}
              />
            )}
          />

          <Controller
            name="partnerEinzelzimmer"
            control={control}
            render={({ field }) => (
              <Checkbox
                label="Einbettzimmer im Krankenhaus"
                description="Unterbringung im Einzelzimmer bei stationärer Behandlung"
                checked={field.value}
                onChange={field.onChange}
              />
            )}
          />

          <Controller
            name="partnerZahnersatzPremium"
            control={control}
            render={({ field }) => (
              <Checkbox
                label="Premium-Zahnersatz"
                description="Hochwertige Versorgung bei Zahnersatz und Implantaten"
                checked={field.value}
                onChange={field.onChange}
              />
            )}
          />

          <Controller
            name="partnerAlternativmedizin"
            control={control}
            render={({ field }) => (
              <Checkbox
                label="Alternativmedizin"
                description="Heilpraktiker, Osteopathie, Akupunktur"
                checked={field.value}
                onChange={field.onChange}
              />
            )}
          />

          <Controller
            name="partnerAuslandsschutz"
            control={control}
            render={({ field }) => (
              <Checkbox
                label="Weltweiter Auslandsschutz"
                description="Versicherungsschutz bei Reisen und Auslandsaufenthalten"
                checked={field.value}
                onChange={field.onChange}
              />
            )}
          />
        </div>

        <div className="mt-4 space-y-4">
          <Controller
            name="partnerSchnelleFacharzttermine"
            control={control}
            render={({ field }) => (
              <Slider
                label="Wichtigkeit schneller Facharzttermine"
                tooltip="Wie wichtig ist Person B ein schneller Zugang zu Fachärzten? 1 = unwichtig, 10 = sehr wichtig"
                min={1}
                max={10}
                step={1}
                value={field.value}
                onChange={field.onChange}
                formatValue={(value) => `${value}/10`}
              />
            )}
          />

          <Controller
            name="partnerVorsorgeExtra"
            control={control}
            render={({ field }) => (
              <Slider
                label="Wichtigkeit erweiterter Vorsorgeuntersuchungen"
                tooltip="Wie wichtig sind Person B erweiterte Vorsorge- und Früherkennungsuntersuchungen? 1 = unwichtig, 10 = sehr wichtig"
                min={1}
                max={10}
                step={1}
                value={field.value}
                onChange={field.onChange}
                formatValue={(value) => `${value}/10`}
              />
            )}
          />
        </div>
      </div>
    </div>
  );
};

export { PartnerHealthStep };
