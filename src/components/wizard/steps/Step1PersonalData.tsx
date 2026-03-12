import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useInsuranceStore } from '../../../store';
import { step1Schema, type Step1Data } from '../../../schemas';
import { Input, Select, RadioGroup, StepIntro, EduCard, GlossaryTerm, ContextualAlert } from '../../ui';
import { CurrencyInput } from '../fields';
import { de } from '../../../i18n/de';
import { BUNDESLAENDER } from '../../../config/bundeslaender';
import type { RadioOption } from '../../ui/RadioGroup';
import { getPersonalTriggers } from '../../../engine/eduTriggers';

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
  const watchedAlter = watch('alter');
  const watchedGeschlecht = watch('geschlecht');
  const watchedBerufsstatus = watch('berufsstatus');
  const watchedAktuelleVersicherung = watch('aktuelleVersicherung');
  const watchedBruttoJahreseinkommen = watch('bruttoJahreseinkommen');

  // Trigger-Logik
  const triggers = getPersonalTriggers({
    alter: watchedAlter ?? alter,
    berufsstatus: watchedBerufsstatus ?? berufsstatus,
    bruttoJahreseinkommen: watchedBruttoJahreseinkommen ?? bruttoJahreseinkommen,
  });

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

      <StepIntro
        icon="🏥"
        text="Alter und Berufsstatus sind die zwei Schlüsselfaktoren, die entscheiden, ob du überhaupt zwischen PKV und GKV wählen kannst — und was die PKV dich kosten würde."
      />

      <ContextualAlert triggers={triggers} />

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

        <div className="mt-6 space-y-0">
          <EduCard
            title="Wer darf in die PKV?"
            shortInfo={
              <span>
                Als Angestellter brauchst du ein Jahresbrutto über der{' '}
                <GlossaryTerm termKey="Versicherungspflichtgrenze">Versicherungspflichtgrenze</GlossaryTerm>
                . Als Selbstständiger, Freiberufler oder Beamter hast du immer freie Wahl.
              </span>
            }
            deepDive={
              <span>
                Angestellte müssen die <GlossaryTerm termKey="JAEG">JAEG</GlossaryTerm> (2026: 77.400 €/Jahr = 6.450 €/Monat brutto) überschreiten — und zwar voraussichtlich auch im Folgejahr.
                Selbstständige, Freiberufler und Beamte können unabhängig vom Einkommen in die PKV wechseln.
                Ein Rückwechsel in die GKV ist als Selbstständiger an Voraussetzungen geknüpft, etwa eine versicherungspflichtige Anstellung unterhalb der JAEG.
                <br /><br />
                <strong>Beamte</strong> erhalten eine <GlossaryTerm termKey="Beihilfe">Beihilfe</GlossaryTerm> vom Dienstherren (50–80 % der Kosten) — die PKV ist daher für Beamte in den meisten Fällen kostengünstiger als die GKV.
              </span>
            }
          />
          <EduCard
            title="Warum ist dein Alter so entscheidend?"
            shortInfo={
              <span>
                Je jünger du die PKV startest, desto günstiger bleibt sie. Der Grund:{' '}
                <GlossaryTerm termKey="Altersrueckstellungen">Altersrückstellungen</GlossaryTerm> — ein Puffer für später.
              </span>
            }
            deepDive="Die PKV kalkuliert bei Eintritt deinen Beitrag auf Basis deines Alters und Gesundheitszustands. Gleichzeitig baust du Altersrückstellungen auf — angespartes Kapital, das im Alter die Prämien drückt. Beispiel: Einstieg mit 30 → ~350 €/Monat (Komfort-Tarif). Einstieg mit 45 → ~550 €/Monat für dasselbe Leistungsniveau. Altersrückstellungen sind beim Anbieterwechsel nur als Portabilitätsbetrag (§ 204 VVG) übertragbar — oft deutlich weniger als das Gesamtguthaben."
          />
        </div>
      </div>
    </div>
  );
};
