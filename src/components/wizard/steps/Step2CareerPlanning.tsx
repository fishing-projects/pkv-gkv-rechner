import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useInsuranceStore } from '../../../store';
import { step2Schema, type Step2Data } from '../../../schemas';
import { Input, Checkbox, StepIntro, EduCard, GlossaryTerm, ContextualAlert } from '../../ui';
import { PercentageInput, CurrencyInput, YearPicker } from '../fields';
import { de } from '../../../i18n/de';
import { CURRENT_YEAR } from '../../../config/constants';
import type { GeplanteTeilzeit } from '../../../types/personal';
import { getCareerTriggers, hasPkvTendenz } from '../../../engine/eduTriggers';

export const Step2CareerPlanning: React.FC = () => {
  const {
    gehaltsentwicklung,
    renteneintrittsalter,
    selbststaendigkeitGeplant,
    selbststaendigkeitJahr,
    sabbaticalGeplant,
    sabbaticalJahr,
    sabbaticalDauerMonate,
    geplanteTeilzeiten,
    erwarteteRente,
    updateFormData,
    alter,
    aktuelleVersicherung,
    berufsstatus,
    bruttoJahreseinkommen,
  } = useInsuranceStore();

  const {
    register,
    formState: { errors },
    watch,
    setValue,
  } = useForm<Step2Data>({
    resolver: zodResolver(step2Schema),
    defaultValues: {
      gehaltsentwicklung,
      renteneintrittsalter,
      selbststaendigkeitGeplant,
      selbststaendigkeitJahr,
      sabbaticalGeplant,
      sabbaticalJahr,
      sabbaticalDauerMonate,
      geplanteTeilzeiten,
      erwarteteRente,
    },
    mode: 'onChange',
  });

  useEffect(() => {
    const subscription = watch((data) => {
      updateFormData(data as Partial<Step2Data>);
    });
    return () => subscription.unsubscribe();
  }, [watch, updateFormData]);

  const watchedGehaltsentwicklung = watch('gehaltsentwicklung');
  const watchedSelbststaendigkeitGeplant = watch('selbststaendigkeitGeplant');
  const watchedSelbststaendigkeitJahr = watch('selbststaendigkeitJahr');
  const watchedSabbaticalGeplant = watch('sabbaticalGeplant');
  const watchedSabbaticalJahr = watch('sabbaticalJahr');
  const watchedTeilzeiten = watch('geplanteTeilzeiten');
  const watchedRente = watch('erwarteteRente');

  // Trigger-Logik
  const pkvTendenz = hasPkvTendenz({
    aktuelleVersicherung,
    berufsstatus,
    bruttoJahreseinkommen,
  });
  const triggers = getCareerTriggers({
    sabbaticalGeplant: watchedSabbaticalGeplant ?? sabbaticalGeplant,
    selbststaendigkeitGeplant: watchedSelbststaendigkeitGeplant ?? selbststaendigkeitGeplant,
    erwarteteRente: watchedRente ?? erwarteteRente,
    hasPkvTendenz: pkvTendenz,
  });

  const minCareerYear = CURRENT_YEAR;
  const maxCareerYear = CURRENT_YEAR + (67 - alter);

  const addTeilzeit = () => {
    const newTeilzeit: GeplanteTeilzeit = {
      vonJahr: CURRENT_YEAR + 1,
      bisJahr: CURRENT_YEAR + 2,
      bruttoJahresgehalt: 30000,
    };
    setValue('geplanteTeilzeiten', [...watchedTeilzeiten, newTeilzeit]);
  };

  const removeTeilzeit = (index: number) => {
    setValue(
      'geplanteTeilzeiten',
      watchedTeilzeiten.filter((_, i) => i !== index),
    );
  };

  const updateTeilzeit = (index: number, field: keyof GeplanteTeilzeit, value: number) => {
    const updated = watchedTeilzeiten.map((t, i) =>
      i === index ? { ...t, [field]: value } : t,
    );
    setValue('geplanteTeilzeiten', updated);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">
          {de.steps.career}
        </h2>
        <p className="mt-2 text-sm text-gray-600">
          Planen Sie Ihre berufliche Zukunft. Diese Informationen helfen, Ihre Einkommensentwicklung zu projizieren.
        </p>
      </div>

      <StepIntro
        icon="💼"
        text="Deine PKV-Prämie kennt kein Auf und Ab mit deinem Gehalt. Was heute erschwinglich ist, kann bei Sabbatical, Elternzeit oder im Rentenalter zur Falle werden."
      />

      <ContextualAlert triggers={triggers} />

      <div className="space-y-6">
        {/* Gehaltsentwicklung */}
        <PercentageInput
          label={de.fields.gehaltsentwicklung}
          value={watchedGehaltsentwicklung}
          onChange={(value) => setValue('gehaltsentwicklung', value)}
          error={errors.gehaltsentwicklung?.message}
          tooltip="Erwartete durchschnittliche jährliche Gehaltssteigerung in Prozent"
          min={0}
          max={10}
        />

        {/* Renteneintrittsalter */}
        <Input
          label={de.fields.renteneintrittsalter}
          type="number"
          error={errors.renteneintrittsalter?.message}
          tooltip="Ihr geplantes Renteneintrittsalter"
          {...register('renteneintrittsalter', { valueAsNumber: true })}
          min={55}
          max={70}
        />

        {/* Erwartete Rente (von Step7 hierher verschoben — 2A) */}
        <CurrencyInput
          label="Erwartete monatliche Rente (brutto)"
          value={watchedRente}
          onChange={(value) => setValue('erwarteteRente', value)}
          error={errors.erwarteteRente?.message}
          tooltip="Ihre voraussichtliche gesetzliche Rente – wichtig für die Beitragskalkulation im Rentenalter"
          min={0}
          max={10000}
        />

        {/* Selbstständigkeit geplant */}
        <div className="space-y-4">
          <Checkbox
            label="Selbstständigkeit geplant"
            description="Planen Sie, sich in Zukunft selbstständig zu machen?"
            {...register('selbststaendigkeitGeplant')}
          />

          {watchedSelbststaendigkeitGeplant && (
            <div className="pl-8">
              <YearPicker
                label="Geplantes Jahr der Selbstständigkeit"
                value={watchedSelbststaendigkeitJahr}
                onChange={(value) => setValue('selbststaendigkeitJahr', value)}
                error={errors.selbststaendigkeitJahr?.message}
                minYear={minCareerYear}
                maxYear={maxCareerYear}
              />
            </div>
          )}
        </div>

        {/* Sabbatical geplant */}
        <div className="space-y-4">
          <Checkbox
            label="Sabbatical geplant"
            description="Planen Sie eine längere berufliche Auszeit?"
            {...register('sabbaticalGeplant')}
          />

          {watchedSabbaticalGeplant && (
            <div className="pl-8 space-y-4">
              <YearPicker
                label="Geplantes Jahr des Sabbaticals"
                value={watchedSabbaticalJahr}
                onChange={(value) => setValue('sabbaticalJahr', value)}
                error={errors.sabbaticalJahr?.message}
                minYear={minCareerYear}
                maxYear={maxCareerYear}
              />

              <Input
                label="Dauer in Monaten"
                type="number"
                error={errors.sabbaticalDauerMonate?.message}
                {...register('sabbaticalDauerMonate', { valueAsNumber: true })}
                min={1}
                max={24}
              />
            </div>
          )}
        </div>

        {/* Teilzeiten */}
        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Geplante Teilzeitphasen</h3>
            <p className="text-sm text-gray-600">
              Fügen Sie Zeiträume hinzu, in denen Sie mit reduziertem Gehalt arbeiten möchten.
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

        <div className="mt-6 space-y-0">
          <EduCard
            title="Sabbatical & Teilzeit — der PKV-Starre-Effekt"
            shortInfo={
              <span>
                In der GKV sinkt dein Beitrag automatisch mit deinem Gehalt. Die PKV-Prämie bleibt —
                und der <GlossaryTerm termKey="Arbeitgeberzuschuss">Arbeitgeberzuschuss</GlossaryTerm> fällt weg.
              </span>
            }
            deepDive="Wer in der PKV ein unbezahltes Sabbatical macht, trägt plötzlich 100 % des Beitrags selbst — der Arbeitgeberzuschuss (2026: max. 421,76 €/Monat) entfällt sofort. Bei 700 €/Monat Beitrag: statt 350 €, plötzlich 700 € — in einem Monat ohne Gehalt. In der GKV fällst du bei Sabbatical automatisch in die Familienversicherung (sofern Partner GKV hat) oder zahlst Mindestbeiträge."
          />
          <EduCard
            title="Selbstständigkeit — der Punkt ohne Rückkehr"
            shortInfo={
              <span>
                Selbstständige in der PKV zahlen den vollen Beitrag allein. Zurück in die GKV?
                Fast unmöglich. Das <GlossaryTerm termKey="Krankentagegeld">Krankentagegeld</GlossaryTerm> wird plötzlich essentiell.
              </span>
            }
            deepDive="Als Selbstständiger gibt es keinen Arbeitgeberzuschuss. Du zahlst den vollen Beitrag — bei einem Komfort-Tarif mit Krankentagegeld oft 800–1.000 €/Monat. Wer einmal als Selbstständiger in der PKV ist und unter 55 bleibt, kommt praktisch nicht mehr in die GKV zurück."
          />
          <EduCard
            title="Die PKV-Falle im Rentenalter"
            shortInfo={
              <span>
                Rentner in der <GlossaryTerm termKey="KVdR">KVdR</GlossaryTerm> zahlen nur auf ihre Rente Beiträge.
                Wer die <GlossaryTerm termKey="NeunZehntelRegelung">9/10-Regelung</GlossaryTerm> nicht erfüllt, zahlt auf alles.
              </span>
            }
            deepDive="Die KVdR gilt nur, wer in der zweiten Berufshälfte mindestens 9/10 der Zeit GKV-versichert war. Wer das nicht schafft, ist im Alter freiwillig gesetzlich versichert — und zahlt GKV-Beiträge auf die gesamte Einkommenssumme: Rente + Mieteinnahmen + Kapitalerträge. Beispiel: 2.000 € Rente + 1.000 € Mieteinnahmen = ~525 €/Monat GKV-Beitrag statt ~350 € in der KVdR."
          />
        </div>
      </div>
    </div>
  );
};
