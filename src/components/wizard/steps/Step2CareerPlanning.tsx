import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useInsuranceStore } from '../../../store';
import { step2Schema, type Step2Data } from '../../../schemas';
import { Input, Checkbox, StepIntro, EduCard, EduHint, GlossaryTerm, ContextualAlert } from '../../ui';
import { PercentageInput, CurrencyInput } from '../fields';
import { de } from '../../../i18n/de';
import { getCareerTriggers, hasPkvTendenz } from '../../../engine/eduTriggers';

export const Step2CareerPlanning: React.FC = () => {
  const {
    gehaltsentwicklung,
    renteneintrittsalter,
    erwarteteRente,
    erfuelltKVdR,
    sonstigeEinkuenfteRente,
    updateFormData,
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
      erwarteteRente,
      erfuelltKVdR,
      sonstigeEinkuenfteRente,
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
  const watchedRente = watch('erwarteteRente');
  const watchedErfuelltKVdR = watch('erfuelltKVdR');
  const watchedSonstigeEinkuenfte = watch('sonstigeEinkuenfteRente');

  // Trigger-Logik
  const pkvTendenz = hasPkvTendenz({
    aktuelleVersicherung,
    berufsstatus,
    bruttoJahreseinkommen,
  });
  const triggers = getCareerTriggers({
    sabbaticalGeplant: false,
    selbststaendigkeitGeplant: false,
    erwarteteRente: watchedRente ?? erwarteteRente,
    hasPkvTendenz: pkvTendenz,
    erfuelltKVdR: watchedErfuelltKVdR ?? erfuelltKVdR,
    sonstigeEinkuenfteRente: watchedSonstigeEinkuenfte ?? sonstigeEinkuenfteRente,
  });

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
        text="PKV-Prämien sind einkommensunabhängig und planbar — ein klarer Vorteil für Gutverdienende. Bei Gehaltsveränderungen, Sabbatical oder im Rentenalter solltest du die Beitragsstruktur im Blick behalten."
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
        <EduHint
          show={(watchedRente ?? erwarteteRente) < 1800}
          text="Niedrige Rente: Im Rentenalter könnte die PKV günstiger sein als die GKV."
          detail="GKV-Rentner in der KVdR zahlen ~18,3 % auf ihre gesetzliche Rente. Bei niedriger Rente ist der absolute GKV-Beitrag zwar gering — aber Kapital- und Mieteinnahmen erhöhen die Basis. Die PKV-Prämie bleibt davon unberührt."
        />

        {/* KVdR-Voraussetzung */}
        <div className="space-y-4">
          <Checkbox
            label="KVdR-Voraussetzung erfüllt (9/10-Regel)"
            description="In den letzten 10 Jahren der zweiten Berufshälfte mindestens 9 Jahre gesetzlich krankenversichert — typisch für Angestellte ohne längere PKV-Zeiten."
            {...register('erfuelltKVdR')}
          />
          <EduHint
            show={!(watchedErfuelltKVdR ?? erfuelltKVdR)}
            text="Ohne KVdR zählen alle Einkünfte zur Beitragsbemessung — nicht nur die Rente."
            detail="Freiwillig versicherte Rentner zahlen GKV-Beiträge auf Rente + Mieteinnahmen + Kapitalerträge bis zur BBG (5.812,50 €/Monat). Das Modell berücksichtigt das in der Projektion."
          />

          {!watchedErfuelltKVdR && (
            <div className="pl-8">
              <CurrencyInput
                label="Sonstige monatliche Einkünfte im Rentenalter (Miete, Kapital)"
                value={watchedSonstigeEinkuenfte ?? 0}
                onChange={(value) => setValue('sonstigeEinkuenfteRente', value)}
                error={errors.sonstigeEinkuenfteRente?.message}
                tooltip="Mieteinnahmen, Kapitalerträge o. ä. im Rentenalter — fließen als freiwillig Versicherter in die GKV-Beitragsbemessung ein"
                min={0}
                max={10000}
              />
            </div>
          )}
        </div>

        <div className="mt-6 space-y-0">
          {((watchedRente ?? erwarteteRente) < 2000 || !(watchedErfuelltKVdR ?? erfuelltKVdR) || pkvTendenz) && (
            <EduCard
              title="PKV und GKV im Rentenalter — was du wissen solltest"
              shortInfo={
                <span>
                  PKV-Versicherte zahlen im Rentenalter einkommensunabhängige Prämien.
                  GKV-Rentner in der <GlossaryTerm termKey="KVdR">KVdR</GlossaryTerm> zahlen einkommensabhängige Beiträge —
                  wer die <GlossaryTerm termKey="NeunZehntelRegelung">9/10-Regelung</GlossaryTerm> nicht erfüllt, auf alle Einkünfte.
                </span>
              }
              deepDive="PKV im Rentenalter: Beitrag bleibt stabil und durch Altersrückstellungen sowie den Beitragsentlastungstarif planbar. GKV-Rentner in der KVdR zahlen nur auf die gesetzliche Rente Beiträge (~ca. 18,3 %). Wer die KVdR-Voraussetzung (9/10 der zweiten Berufshälfte in der GKV) nicht erfüllt, ist freiwillig versichert — dann werden alle Einkünfte herangezogen: Rente + Mieteinnahmen + Kapitalerträge. Beispiel: 2.000 € Rente + 1.000 € Mieteinnahmen = ~525 €/Monat statt ~350 € in der KVdR."
            />
          )}
        </div>
      </div>
    </div>
  );
};
