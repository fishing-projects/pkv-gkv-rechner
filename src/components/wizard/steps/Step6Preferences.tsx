import React, { useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { step6Schema, type Step6Data } from '../../../schemas/step6';
import { useInsuranceStore } from '../../../store';
import { RadioGroup, StepIntro, EduCard, GlossaryTerm, ContextualAlert } from '../../ui';
import { CurrencyInput } from '../fields';
import type { RadioOption } from '../../ui/RadioGroup';
import { getPreferencesTriggers } from '../../../engine/eduTriggers';

const TARIFF_LEVEL_OPTIONS: RadioOption[] = [
  {
    value: 'basis',
    label: 'Basis',
    description: 'Grundversorgung, gesetzlicher Standard – ca. 250–400 €/Monat',
  },
  {
    value: 'komfort',
    label: 'Komfort',
    description: 'Erweiterte Leistungen, kurze Wartezeiten – ca. 400–600 €/Monat',
  },
  {
    value: 'premium',
    label: 'Premium',
    description: 'Chefarzt, Einbettzimmer, alle Extras – ca. 600–900 €/Monat',
  },
  {
    value: 'individuell',
    label: 'Individueller Tarif (manueller Beitrag)',
    description: 'Ich kenne meinen genauen PKV-Beitrag und möchte ihn direkt eingeben',
  },
];

const BE_OPTIONS: RadioOption[] = [
  {
    value: 'none',
    label: 'Kein BE-Tarif',
    description: 'Kein Beitragsentlastungstarif',
  },
  {
    value: 'option1',
    label: 'BE Option 1',
    description: '127 €/Monat Zahlung → 500 €/Monat Entlastung ab 67',
  },
  {
    value: 'option2',
    label: 'BE Option 2',
    description: '80 €/Monat Zahlung → 300 €/Monat Entlastung ab 67',
  },
];

// Wiederverwendbare PKV-Tarifwahl-Sektion (Person A und B)
function TarifwahlSektion({
  prefix,
  label,
  control,
  watch,
  errors,
}: {
  prefix: '' | 'partner';
  label: string;
  control: ReturnType<typeof useForm<Step6Data>>['control'];
  watch: ReturnType<typeof useForm<Step6Data>>['watch'];
  errors: ReturnType<typeof useForm<Step6Data>>['formState']['errors'];
}) {
  const tariffField = prefix === '' ? 'tariffLevel' : 'partnerTariffLevel';
  const sbField = prefix === '' ? 'selbstbeteiligung' : 'partnerSelbstbeteiligung';
  const beField = prefix === '' ? 'beOption' : 'partnerBeOption';
  const bezField = prefix === '' ? 'bezSparbeitragMonatlich' : 'partnerBezSparbeitragMonatlich';
  const reduktionField =
    prefix === '' ? 'erwarteterBeitragsreduktionAlter' : 'partnerErwarteterBeitragsreduktionAlter';

  // Individuelle Felder
  const grundbetragField = prefix === '' ? 'individuellGrundbetrag' : 'partnerIndividuellGrundbetrag';
  const pflegeField = prefix === '' ? 'individuellPflegepflichtversicherung' : 'partnerIndividuellPflegepflichtversicherung';
  const ktgField = prefix === '' ? 'individuellKrankenTagegeld' : 'partnerIndividuellKrankenTagegeld';
  const kurField = prefix === '' ? 'individuellKurTagegeld' : 'partnerIndividuellKurTagegeld';
  const zuschlagField = prefix === '' ? 'individuellGesetzlicherZuschlag' : 'partnerIndividuellGesetzlicherZuschlag';
  const betField = prefix === '' ? 'individuellBeitragsentlastungstarif' : 'partnerIndividuellBeitragsentlastungstarif';
  const breField = prefix === '' ? 'individuellBeitragsrueckerstattung' : 'partnerIndividuellBeitragsrueckerstattung';

  const watchedTariff = watch(tariffField as keyof Step6Data) as string | undefined;
  const watchedBeOption = watch(beField as keyof Step6Data) as string | undefined;
  const isIndividuell = watchedTariff === 'individuell';

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-800">{label}</h3>

      <Controller
        name={tariffField as keyof Step6Data}
        control={control}
        render={({ field }) => (
          <RadioGroup
            label="Gewünschtes Tarifniveau"
            tooltip="Das Tarifniveau bestimmt den Umfang der versicherten Leistungen und damit auch die Beitragshöhe. Die angezeigten Preise sind Richtwerte."
            options={TARIFF_LEVEL_OPTIONS}
            value={field.value as string}
            onChange={field.onChange}
            name={tariffField}
            layout="vertical"
            error={(errors[tariffField as keyof Step6Data] as { message?: string })?.message}
          />
        )}
      />

      {isIndividuell && (
        <div className="pl-4 space-y-4 border-l-2 border-blue-200">
          <p className="text-sm font-medium text-gray-700">Ihre PKV-Beitragsbausteine (monatlich)</p>

          <Controller
            name={grundbetragField as keyof Step6Data}
            control={control}
            render={({ field }) => (
              <CurrencyInput
                label="Grundbetrag"
                tooltip="Wie hoch ist der monatliche Grundbetrag?"
                value={(field.value as number | null) ?? 0}
                onChange={(value) => field.onChange(value)}
                min={0}
                max={5000}
                error={(errors[grundbetragField as keyof Step6Data] as { message?: string })?.message}
              />
            )}
          />

          <Controller
            name={pflegeField as keyof Step6Data}
            control={control}
            render={({ field }) => (
              <CurrencyInput
                label="Pflegepflichtversicherung"
                tooltip="Wie hoch ist der Beitrag zur Pflegepflichtversicherung?"
                value={(field.value as number | null) ?? 0}
                onChange={(value) => field.onChange(value)}
                min={0}
                max={1000}
                error={(errors[pflegeField as keyof Step6Data] as { message?: string })?.message}
              />
            )}
          />

          <Controller
            name={ktgField as keyof Step6Data}
            control={control}
            render={({ field }) => (
              <CurrencyInput
                label="Kranken-Tagegeld"
                tooltip="Wie hoch ist der Beitrag für das Kranken-Tagegeld? (entfällt automatisch ab 67)"
                value={(field.value as number | null) ?? 0}
                onChange={(value) => field.onChange(value)}
                min={0}
                max={500}
                error={(errors[ktgField as keyof Step6Data] as { message?: string })?.message}
              />
            )}
          />

          <Controller
            name={kurField as keyof Step6Data}
            control={control}
            render={({ field }) => (
              <CurrencyInput
                label="Kurtagegeld"
                tooltip="Wie hoch ist der Beitrag für das Kurtagegeld?"
                value={(field.value as number | null) ?? 0}
                onChange={(value) => field.onChange(value)}
                min={0}
                max={500}
                error={(errors[kurField as keyof Step6Data] as { message?: string })?.message}
              />
            )}
          />

          <Controller
            name={zuschlagField as keyof Step6Data}
            control={control}
            render={({ field }) => (
              <CurrencyInput
                label="Gesetzlicher Zuschlag (Altersrückstellung)"
                tooltip="Wie hoch ist der gesetzliche Zuschlag? (entfällt automatisch ab 60)"
                value={(field.value as number | null) ?? 0}
                onChange={(value) => field.onChange(value)}
                min={0}
                max={500}
                error={(errors[zuschlagField as keyof Step6Data] as { message?: string })?.message}
              />
            )}
          />

          <Controller
            name={betField as keyof Step6Data}
            control={control}
            render={({ field }) => (
              <CurrencyInput
                label="Beitragsentlastungstarif"
                tooltip="Wie hoch ist ein möglicher Beitragsentlastungstarif? (wird bis 67 gezahlt, danach als Entlastung gutgeschrieben)"
                value={(field.value as number | null) ?? 0}
                onChange={(value) => field.onChange(value)}
                min={0}
                max={500}
                error={(errors[betField as keyof Step6Data] as { message?: string })?.message}
              />
            )}
          />

          <Controller
            name={breField as keyof Step6Data}
            control={control}
            render={({ field }) => (
              <CurrencyInput
                label="Mögliche Beitragsrückerstattung (jährlich)"
                tooltip="Mögliche jährliche Beitragsrückerstattung bei Leistungsfreiheit. Ob und wann diese eintritt, hängt von Ihrer BRE-Erwartung in Schritt 5 ab."
                value={(field.value as number | null) ?? 0}
                onChange={(value) => field.onChange(value)}
                min={0}
                max={5000}
                error={(errors[breField as keyof Step6Data] as { message?: string })?.message}
              />
            )}
          />
        </div>
      )}

      <Controller
        name={sbField as keyof Step6Data}
        control={control}
        render={({ field }) => (
          <CurrencyInput
            label="Jährliche Selbstbeteiligung"
            tooltip="Höhere Selbstbeteiligung bedeutet niedrigere monatliche Beiträge, aber höhere Kosten bei Behandlungen."
            value={field.value as number}
            onChange={field.onChange}
            min={0}
            max={5000}
            error={(errors[sbField as keyof Step6Data] as { message?: string })?.message}
          />
        )}
      />

      <Controller
        name={beField as keyof Step6Data}
        control={control}
        render={({ field }) => (
          <RadioGroup
            label="Beitragsentlastungstarif (BE)"
            tooltip="Ein BE-Tarif senkt die PKV-Prämie im Rentenalter. Dafür zahlen Sie während der Erwerbsphase einen Zusatzbeitrag."
            options={BE_OPTIONS}
            value={field.value as string}
            onChange={field.onChange}
            name={beField}
            layout="vertical"
            error={(errors[beField as keyof Step6Data] as { message?: string })?.message}
          />
        )}
      />

      {watchedBeOption !== 'none' && watchedBeOption !== undefined && (
        <div className="pl-4 space-y-4 border-l-2 border-blue-200">
          <p className="text-sm font-medium text-gray-700">Individuelle BEZ-Parameter (optional)</p>

          <Controller
            name={bezField as keyof Step6Data}
            control={control}
            render={({ field }) => (
              <CurrencyInput
                label="BEZ-Sparbeitrag monatlich"
                tooltip="Ihr monatlicher Zusatzbeitrag für den Beitragsentlastungstarif (überschreibt den Standardwert)"
                value={field.value as number}
                onChange={field.onChange}
                min={0}
                max={500}
                error={(errors[bezField as keyof Step6Data] as { message?: string })?.message}
              />
            )}
          />

          <Controller
            name={reduktionField as keyof Step6Data}
            control={control}
            render={({ field }) => (
              <CurrencyInput
                label="Erwartete Beitragsreduktion ab Rentenalter (€/Monat)"
                tooltip="Wie viel möchten Sie durch den BEZ-Tarif ab Rentenalter monatlich einsparen?"
                value={field.value as number}
                onChange={field.onChange}
                min={0}
                max={2000}
                error={
                  (errors[reduktionField as keyof Step6Data] as { message?: string })?.message
                }
              />
            )}
          />
        </div>
      )}
    </div>
  );
}

const Step6Preferences: React.FC = () => {
  const {
    rechnerModus,
    tariffLevel,
    beOption,
    selbstbeteiligung,
    individuellGrundbetrag,
    individuellPflegepflichtversicherung,
    individuellKrankenTagegeld,
    individuellKurTagegeld,
    individuellGesetzlicherZuschlag,
    individuellBeitragsentlastungstarif,
    individuellBeitragsrueckerstattung,
    bezSparbeitragMonatlich,
    erwarteterBeitragsreduktionAlter,
    partnerTariffLevel,
    partnerBeOption,
    partnerSelbstbeteiligung,
    partnerIndividuellGrundbetrag,
    partnerIndividuellPflegepflichtversicherung,
    partnerIndividuellKrankenTagegeld,
    partnerIndividuellKurTagegeld,
    partnerIndividuellGesetzlicherZuschlag,
    partnerIndividuellBeitragsentlastungstarif,
    partnerIndividuellBeitragsrueckerstattung,
    partnerBezSparbeitragMonatlich,
    partnerErwarteterBeitragsreduktionAlter,
    alter,
    geplanteKinder,
    vorerkrankungenKategorien,
    breErwartung,
    updateFormData,
  } = useInsuranceStore();

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<Step6Data>({
    resolver: zodResolver(step6Schema),
    defaultValues: {
      tariffLevel,
      beOption,
      selbstbeteiligung,
      individuellGrundbetrag,
      individuellPflegepflichtversicherung,
      individuellKrankenTagegeld,
      individuellKurTagegeld,
      individuellGesetzlicherZuschlag,
      individuellBeitragsentlastungstarif,
      individuellBeitragsrueckerstattung,
      bezSparbeitragMonatlich,
      erwarteterBeitragsreduktionAlter,
      partnerTariffLevel,
      partnerBeOption,
      partnerSelbstbeteiligung,
      partnerIndividuellGrundbetrag,
      partnerIndividuellPflegepflichtversicherung,
      partnerIndividuellKrankenTagegeld,
      partnerIndividuellKurTagegeld,
      partnerIndividuellGesetzlicherZuschlag,
      partnerIndividuellBeitragsentlastungstarif,
      partnerIndividuellBeitragsrueckerstattung,
      partnerBezSparbeitragMonatlich,
      partnerErwarteterBeitragsreduktionAlter,
    },
  });

  useEffect(() => {
    const subscription = watch((value) => {
      updateFormData(value as Partial<Step6Data>);
    });
    return () => subscription.unsubscribe();
  }, [watch, updateFormData]);

  // Trigger-Logik
  const triggers = getPreferencesTriggers({
    tariffLevel: (watch('tariffLevel') ?? tariffLevel) as string,
    geplanteKinderAnzahl: geplanteKinder?.length ?? 0,
    selbstbeteiligung: (watch('selbstbeteiligung') ?? selbstbeteiligung ?? 0) as number,
    vorerkrankungenKategorien: vorerkrankungenKategorien ?? [],
    beOption: (watch('beOption') ?? beOption ?? 'none') as string,
    alter,
    breErwartung: breErwartung ?? 0,
  });

  const onSubmit = (data: Step6Data) => {
    updateFormData(data);
  };

  const isPaarModus = rechnerModus === 'paar';

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-gray-900">PKV-Tarifwahl</h2>
        <p className="text-sm text-gray-600">
          {isPaarModus
            ? 'Legen Sie für jede Person individuell Tarifniveau und finanzielle Konditionen fest.'
            : 'Wählen Sie Ihr gewünschtes Tarifniveau und legen Sie die finanziellen Konditionen fest.'}
        </p>
      </div>

      <StepIntro
        icon="⭐"
        text="Der Tarif bestimmt nicht nur deine Leistungen, sondern auch deine finanzielle Flexibilität. Selbstbeteiligung und Beitragsentlastung sind die mächtigsten Stellschrauben."
      />

      <ContextualAlert triggers={triggers} />

      {isPaarModus ? (
        <>
          <div className="p-5 border border-gray-200 rounded-lg space-y-4">
            <TarifwahlSektion
              prefix=""
              label="Person A – PKV-Tarifwahl"
              control={control}
              watch={watch}
              errors={errors}
            />
          </div>

          <div className="p-5 border border-gray-200 rounded-lg space-y-4">
            <TarifwahlSektion
              prefix="partner"
              label="Person B – PKV-Tarifwahl"
              control={control}
              watch={watch}
              errors={errors}
            />
          </div>
        </>
      ) : (
        <TarifwahlSektion
          prefix=""
          label=""
          control={control}
          watch={watch}
          errors={errors}
        />
      )}

      <div className="mt-6 space-y-0">
        <EduCard
          title="Basis, Komfort, Premium — was steckt dahinter?"
          shortInfo="Basis deckt das Notwendige. Premium bringt maximalen Komfort. Die Unterschiede liegen nicht nur im Preis."
          deepDive={
            <div className="space-y-2">
              <p><strong>Basis (~250–400 €/Monat):</strong> GKV-Niveau, kein Chefarzt, kein Einzelzimmer. Für: Junge Gesunde, die die PKV-Systematik wollen.</p>
              <p><strong>Komfort (~400–600 €/Monat):</strong> Chefarzt + Zweibettzimmer, Heilpraktiker. Für: Die meisten Wechsler.</p>
              <p><strong>Premium (~600–900 €/Monat):</strong> Einzelzimmer, weltweiter Schutz, keine Selbstbeteiligung. Für: Vielreisende, Familienversorger.</p>
            </div>
          }
        />
        <EduCard
          title="Selbstbeteiligung — Beitrag senken durch Eigenverantwortung"
          shortInfo={
            <span>
              Wer bereit ist, kleine Arztkosten selbst zu tragen, spart am Monatsbeitrag.
              Kombiniert mit <GlossaryTerm termKey="BRE">Beitragsrückerstattung</GlossaryTerm> kann das attraktiv sein.
            </span>
          }
          deepDive="Eine Selbstbeteiligung von 600 €/Jahr kann den Monatsbeitrag um 50–150 € senken. Du trägst die kleinen Rechnungen selbst, die PKV springt bei teuren Fällen ein. Die Selbstbeteiligung gilt pro Person. Bei guter Gesundheit + BRE ergibt sich oft ein günstiges Gesamtmodell."
        />
        <EduCard
          title="Beitragsentlastungstarif — Investition in die Zukunft"
          shortInfo={
            <span>
              Du zahlst heute etwas mehr — damit der{' '}
              <GlossaryTerm termKey="Beitragsentlastungstarif">Beitragsentlastungstarif</GlossaryTerm>{' '}
              deinen Rentenbeitrag drückt.
            </span>
          }
          deepDive="Der BE-Tarif ist ein Zusatzbaustein: 30–80 €/Monat extra heute bauen Kapital auf, das ab Renteneintritt die PKV-Prämie um 200–400 €/Monat reduziert. Besonders sinnvoll unter 35 — je früher, desto mehr Kapital. Wer keinen BE-Tarif hat, zahlt die volle PKV-Prämie aus der Rente."
        />
      </div>
    </form>
  );
};

export { Step6Preferences };
