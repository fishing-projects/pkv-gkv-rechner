import React, { useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { step5Schema, type Step5Data } from '../../../schemas/step5';
import { useInsuranceStore } from '../../../store';
import { RadioGroup, Checkbox, Slider, StepIntro, EduCard, GlossaryTerm, ContextualAlert } from '../../ui';
import type { RadioOption } from '../../ui/RadioGroup';
import { getHealthTriggers } from '../../../engine/eduTriggers';

const HEALTH_OPTIONS: RadioOption[] = [
  {
    value: 'sehr_gut',
    label: 'Sehr gut',
    description: 'Keine gesundheitlichen Einschränkungen',
  },
  {
    value: 'gut',
    label: 'Gut',
    description: 'Gelegentlich kleinere Beschwerden',
  },
  {
    value: 'eingeschraenkt',
    label: 'Eingeschränkt',
    description: 'Regelmäßige Behandlungen erforderlich',
  },
  {
    value: 'chronisch',
    label: 'Chronisch erkrankt',
    description: 'Dauerhafte medizinische Betreuung',
  },
];

const VORERKRANKUNGEN_KATEGORIEN = [
  { value: 'herz-kreislauf', label: 'Herz-Kreislauf' },
  { value: 'diabetes', label: 'Diabetes' },
  { value: 'ruecken-gelenke', label: 'Rücken/Gelenke' },
  { value: 'psyche', label: 'Psyche' },
  { value: 'sonstige', label: 'Sonstige' },
] as const;


const Step5Health: React.FC = () => {
  const {
    gesundheitszustand,
    vorerkrankungen,
    vorerkrankungenKategorien,
    raucher,
    geplantBehandlungen,
    breErwartung,
    chefarzt,
    einzelzimmer,
    zahnersatzPremium,
    alternativmedizin,
    auslandsschutz,
    schnelleFacharzttermine,
    vorsorgeExtra,
    alter,
    updateFormData,
  } = useInsuranceStore();

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<Step5Data>({
    resolver: zodResolver(step5Schema),
    defaultValues: {
      gesundheitszustand,
      vorerkrankungen,
      vorerkrankungenKategorien,
      raucher,
      geplantBehandlungen,
      breErwartung,
      chefarzt,
      einzelzimmer,
      zahnersatzPremium,
      alternativmedizin,
      auslandsschutz,
      schnelleFacharzttermine,
      vorsorgeExtra,
    },
  });

  const watchVorerkrankungen = watch('vorerkrankungen');
  const watchKategorien = watch('vorerkrankungenKategorien');

  // Reset vorerkrankungenKategorien if vorerkrankungen is unchecked
  useEffect(() => {
    if (!watchVorerkrankungen && watchKategorien.length > 0) {
      setValue('vorerkrankungenKategorien', []);
    }
  }, [watchVorerkrankungen, watchKategorien.length, setValue]);

  // Auto-save to store on form changes
  useEffect(() => {
    const subscription = watch((value) => {
      updateFormData(value as Partial<Step5Data>);
    });
    return () => subscription.unsubscribe();
  }, [watch, updateFormData]);

  // Trigger-Logik
  const allePkvLeistungenFalse = !watch('chefarzt') && !watch('einzelzimmer') && !watch('zahnersatzPremium') && !watch('alternativmedizin');
  const triggers = getHealthTriggers({
    vorerkrankungenKategorien: watchKategorien ?? vorerkrankungenKategorien ?? [],
    gesundheitszustand: watch('gesundheitszustand') ?? gesundheitszustand,
    alter,
    allePkvLeistungenFalse,
  });

  const onSubmit = (data: Step5Data) => {
    updateFormData(data);
  };

  const handleKategorieToggle = (kategorie: string, checked: boolean) => {
    const current = watchKategorien;
    if (checked) {
      return [...current, kategorie];
    } else {
      return current.filter((k) => k !== kategorie);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-gray-900">
          Gesundheitliche Situation
        </h2>
        <p className="text-sm text-gray-600">
          Ihre Gesundheit beeinflusst die Beitragsberechnung und Annahmekriterien
          der PKV.
        </p>
      </div>

      <StepIntro
        icon="❤️"
        text="Die PKV bewertet Gesundheitsrisiken individuell — wer gesund ist, profitiert oft von günstigeren Beiträgen. Vorerkrankungen können die Konditionen beeinflussen. Die GKV nimmt jeden ohne Prüfung auf."
      />

      <ContextualAlert triggers={triggers} />

      <Controller
        name="gesundheitszustand"
        control={control}
        render={({ field }) => (
          <RadioGroup
            label="Wie würden Sie Ihren aktuellen Gesundheitszustand beschreiben?"
            tooltip="Ihr Gesundheitszustand hat einen wesentlichen Einfluss auf die PKV-Beiträge und die Annahmewahrscheinlichkeit"
            options={HEALTH_OPTIONS}
            value={field.value}
            onChange={field.onChange}
            name="gesundheitszustand"
            layout="vertical"
            error={errors.gesundheitszustand?.message}
          />
        )}
      />

      <Controller
        name="vorerkrankungen"
        control={control}
        render={({ field }) => (
          <Checkbox
            label="Vorerkrankungen vorhanden"
            description="Bestehende oder frühere Erkrankungen, die behandelt wurden oder werden"
            checked={field.value}
            onChange={field.onChange}
          />
        )}
      />

      {watchVorerkrankungen && (
        <div className="ml-8 space-y-3">
          <p className="text-sm font-medium text-gray-700">
            Welche Kategorien betreffen Ihre Vorerkrankungen?
          </p>
          <Controller
            name="vorerkrankungenKategorien"
            control={control}
            render={({ field }) => (
              <div className="space-y-2">
                {VORERKRANKUNGEN_KATEGORIEN.map((kategorie) => (
                  <Checkbox
                    key={kategorie.value}
                    label={kategorie.label}
                    checked={field.value.includes(kategorie.value)}
                    onChange={(e) => {
                      const newValue = handleKategorieToggle(
                        kategorie.value,
                        e.target.checked
                      );
                      field.onChange(newValue);
                    }}
                  />
                ))}
              </div>
            )}
          />
        </div>
      )}

      <Controller
        name="raucher"
        control={control}
        render={({ field }) => (
          <Checkbox
            label="Raucher/in"
            description="Rauchen kann zu höheren PKV-Beiträgen führen"
            checked={field.value}
            onChange={field.onChange}
          />
        )}
      />

      <Controller
        name="breErwartung"
        control={control}
        render={({ field }) => (
          <div className="space-y-2">
            <Slider
              label="Erwartung für Beitragsrückerstattung (PKV)"
              tooltip="In der PKV erhalten Sie bei Leistungsfreiheit eine Beitragsrückerstattung. Geben Sie an, wie oft Sie erwarten, leistungsfrei zu sein."
              min={10}
              max={100}
              step={10}
              value={field.value}
              onChange={field.onChange}
              formatValue={(value) => `${value}%`}
            />
            {errors.breErwartung?.message && (
              <p className="text-sm text-red-600">{errors.breErwartung.message}</p>
            )}
            <p className="text-sm text-gray-600 ml-1">
              {field.value}% bedeutet: Annahme, dass Sie in {field.value}% der Jahre gesund bleiben und eine Beitragsrückerstattung erhalten.
            </p>
          </div>
        )}
      />

      <Controller
        name="geplantBehandlungen"
        control={control}
        render={({ field }) => (
          <Checkbox
            label="Geplante medizinische Behandlungen"
            description="z.B. Zahnersatz, Brille, geplante OP"
            checked={field.value}
            onChange={field.onChange}
          />
        )}
      />

      {/* PKV-Leistungspräferenzen (verschoben von Step6 — 2C) */}
      <div className="border-t border-gray-200 pt-6 mt-2">
        <h3 className="text-lg font-semibold text-gray-900 mb-1">PKV-Leistungspräferenzen</h3>
        <p className="text-sm text-gray-600 mb-4">
          Welche Zusatzleistungen sind Ihnen bei einer PKV wichtig?
        </p>

        <div className="space-y-3">
          <Controller
            name="chefarzt"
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
            name="einzelzimmer"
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
            name="zahnersatzPremium"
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
            name="alternativmedizin"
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
            name="auslandsschutz"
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
            name="schnelleFacharzttermine"
            control={control}
            render={({ field }) => (
              <Slider
                label="Wichtigkeit schneller Facharzttermine"
                tooltip="Wie wichtig ist Ihnen ein schneller Zugang zu Fachärzten? 1 = unwichtig, 10 = sehr wichtig"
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
            name="vorsorgeExtra"
            control={control}
            render={({ field }) => (
              <Slider
                label="Wichtigkeit erweiterter Vorsorgeuntersuchungen"
                tooltip="Wie wichtig sind Ihnen erweiterte Vorsorge- und Früherkennungsuntersuchungen? 1 = unwichtig, 10 = sehr wichtig"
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

      <div className="mt-6 space-y-0">
        <EduCard
          title="Gesundheitsprüfung in der PKV — wie sie funktioniert"
          shortInfo={
            <span>
              Die PKV bewertet Gesundheitsrisiken individuell. Bei sehr gutem Gesundheitsprofil profitierst du von günstigen Beiträgen — bei Vorerkrankungen kann es zu einem{' '}
              <GlossaryTerm termKey="Risikozuschlag">Risikozuschlag</GlossaryTerm> oder einem{' '}
              <GlossaryTerm termKey="Leistungsausschluss">Leistungsausschluss</GlossaryTerm> kommen.
            </span>
          }
          deepDive="Die PKV fragt bei Antragstellung nach deiner Krankengeschichte der letzten 5–10 Jahre: Rückenprobleme, psychische Erkrankungen, Bluthochdruck, Diabetes u. a. Je nach Risikoprofil: Aufnahme ohne Aufschlag (gutes Profil), Risikozuschlag (+20–50 % dauerhaft), Leistungsausschluss für bestimmte Erkrankungen oder — bei sehr hohem Risiko — Ablehnung. Die GKV nimmt jeden aufnehmen, unabhängig vom Gesundheitszustand und ohne Aufpreis."
        />
        <EduCard
          title="PKV-Leistungen: Individuell wählbares Leistungsniveau"
          shortInfo={
            <span>
              In der PKV wählst du dein Leistungsniveau selbst — von der Grundversorgung bis zum{' '}
              <GlossaryTerm termKey="Chefarztbehandlung">Chefarzt</GlossaryTerm>-Einzelzimmer. Was du vertraglich vereinbarst, bleibt garantiert.
            </span>
          }
          deepDive="Die GKV bietet den gesetzlich definierten Leistungsstandard — dieser kann vom Gesetzgeber angepasst werden. Die PKV garantiert vertraglich die vereinbarten Leistungen: Chefarztbehandlung, Einbettzimmer, Alternativmedizin, weltweiter Schutz — alles individuell wählbar. Ein Komfort-Tarif liegt typischerweise ~150–250 €/Monat über einem Basismodell, bietet aber ein deutlich erweitertes Leistungsspektrum."
        />
      </div>
    </form>
  );
};

export { Step5Health };
