import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useInsuranceStore } from '../../../store';
import { step3Schema, type Step3Data } from '../../../schemas';
import { Select, RadioGroup, Checkbox, Input, Button, Card, StepIntro, EduCard, GlossaryTerm, ContextualAlert } from '../../ui';
import { CurrencyInput, YearPicker } from '../fields';
import { de } from '../../../i18n/de';
import { CURRENT_YEAR } from '../../../config/constants';
import type { RadioOption } from '../../ui/RadioGroup';
import type { Kind } from '../../../types/personal';
import { getFamilyTriggers } from '../../../engine/eduTriggers';

export const Step3FamilyStatus: React.FC = () => {
  const {
    familienstand,
    partnerEinkommen,
    partnerVersicherung,
    partnerErwerbstaetig,
    heiratGeplant,
    heiratJahr,
    bestehendeKinder,
    rechnerModus,
    aktuelleVersicherung,
    updateFormData,
    addKind,
    removeKind,
    alter,
  } = useInsuranceStore();

  const {
    register,
    formState: { errors },
    watch,
    setValue,
  } = useForm<Step3Data>({
    resolver: zodResolver(step3Schema),
    defaultValues: {
      familienstand,
      partnerEinkommen,
      partnerVersicherung,
      partnerErwerbstaetig,
      heiratGeplant,
      heiratJahr,
      bestehendeKinder,
    },
    mode: 'onChange',
  });

  // Watch all form values and sync to store
  useEffect(() => {
    const subscription = watch((data) => {
      // Exclude bestehendeKinder from automatic sync as we handle it separately
      const { bestehendeKinder: _, ...restData } = data;
      updateFormData(restData as Partial<Step3Data>);
    });
    return () => subscription.unsubscribe();
  }, [watch, updateFormData]);

  // Watch specific fields for conditional rendering
  const watchedFamilienstand = watch('familienstand');
  const watchedPartnerEinkommen = watch('partnerEinkommen');
  const watchedHeiratGeplant = watch('heiratGeplant');
  const watchedHeiratJahr = watch('heiratJahr');

  const hasPartner = watchedFamilienstand === 'verheiratet' || watchedFamilienstand === 'lebenspartnerschaft';
  const isLedig = watchedFamilienstand === 'ledig';
  const isPaarModus = rechnerModus === 'paar';

  // Trigger-Logik
  const triggers = getFamilyTriggers({
    partnerVorhanden: hasPartner,
    partnerEinkommenJahr: watchedPartnerEinkommen ?? partnerEinkommen,
    partnerVersicherung: (watch('partnerVersicherung') || partnerVersicherung) ?? '',
    eigeneVersicherungTendenz: aktuelleVersicherung,
    heiratGeplant: watchedHeiratGeplant ?? heiratGeplant,
  });

  // Familienstand options
  const familienstandOptions: RadioOption[] = [
    { value: 'ledig', label: 'Ledig' },
    { value: 'verheiratet', label: 'Verheiratet' },
    { value: 'lebenspartnerschaft', label: 'Lebenspartnerschaft' },
    { value: 'geschieden', label: 'Geschieden' },
  ];

  // Partner Versicherung options
  const partnerVersicherungOptions = [
    { value: '', label: 'Bitte wählen', disabled: true },
    { value: 'gkv', label: 'Gesetzliche KV' },
    { value: 'pkv', label: 'Private KV' },
    { value: 'keine', label: 'Familienversichert/Keine' },
  ];

  // Children management
  const handleAddChild = () => {
    const newKind: Kind = {
      alter: 0,
      versicherung: 'gkv',
      inAusbildung: false,
    };
    addKind(newKind);
  };

  const handleRemoveChild = (index: number) => {
    removeKind(index);
  };

  const handleUpdateChild = (index: number, updates: Partial<Kind>) => {
    const updatedChildren = bestehendeKinder.map((child, i) =>
      i === index ? { ...child, ...updates } : child
    );
    updateFormData({ bestehendeKinder: updatedChildren });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">
          {de.steps.familyStatus}
        </h2>
        <p className="mt-2 text-sm text-gray-600">
          Ihre Familiensituation hat großen Einfluss auf die Versicherungskosten, insbesondere durch die Familienversicherung in der GKV.
        </p>
      </div>

      <StepIntro
        icon="👨‍👩‍👧"
        text="Ob dein Partner und Kinder kostenlos mitversichert sind oder nicht, kann den PKV/GKV-Vergleich um hunderte Euro pro Monat verschieben."
      />

      <ContextualAlert triggers={triggers} />

      <div className="space-y-6">
        {/* Familienstand */}
        <RadioGroup
          label={de.fields.familienstand}
          options={familienstandOptions}
          value={watchedFamilienstand}
          onChange={(value) => setValue('familienstand', value as Step3Data['familienstand'])}
          name="familienstand"
          error={errors.familienstand?.message}
          layout="vertical"
        />

        {/* Partner-Details: nur im Einzel-Modus (im Paar-Modus durch Person B abgedeckt — 2B) */}
        {hasPartner && !isPaarModus && (
          <div className="space-y-4 p-4 bg-blue-50 rounded-lg">
            <h3 className="text-lg font-medium text-gray-900">Partner-Details</h3>

            <CurrencyInput
              label={de.fields.partnerEinkommen}
              value={watchedPartnerEinkommen}
              onChange={(value) => setValue('partnerEinkommen', value)}
              error={errors.partnerEinkommen?.message}
              tooltip="Bruttojahreseinkommen Ihres Partners"
              min={0}
              max={500000}
            />

            <Select
              label={de.fields.partnerVersicherung}
              options={partnerVersicherungOptions}
              {...register('partnerVersicherung')}
              error={errors.partnerVersicherung?.message}
              tooltip={de.tooltips.familienversicherung}
            />

            <Checkbox
              label="Partner erwerbstätig"
              description="Ist Ihr Partner aktuell erwerbstätig?"
              {...register('partnerErwerbstaetig')}
            />
          </div>
        )}

        {/* Hinweis im Paar-Modus: Partner-Details bereits in Person-B-Steps erfasst */}
        {hasPartner && isPaarModus && (
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800">
              <strong>Paar-Modus:</strong> Einkommens- und Versicherungsdetails von Person B wurden in den vorherigen Schritten erfasst.
            </p>
          </div>
        )}

        {/* Heirat geplant - nur wenn ledig */}
        {isLedig && (
          <div className="space-y-4">
            <Checkbox
              label="Heirat geplant"
              description="Planen Sie in naher Zukunft zu heiraten?"
              {...register('heiratGeplant')}
            />

            {watchedHeiratGeplant && (
              <div className="pl-8">
                <YearPicker
                  label="Geplantes Heiratsjahr"
                  value={watchedHeiratJahr}
                  onChange={(value) => setValue('heiratJahr', value)}
                  error={errors.heiratJahr?.message}
                  minYear={CURRENT_YEAR}
                  maxYear={CURRENT_YEAR + (67 - alter)}
                />
              </div>
            )}
          </div>
        )}

        {/* Bestehende Kinder */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-medium text-gray-900">Bestehende Kinder</h3>
              <p className="text-sm text-gray-600 mt-1">
                {de.tooltips.familienversicherung}
              </p>
            </div>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={handleAddChild}
            >
              + Kind hinzufügen
            </Button>
          </div>

          {bestehendeKinder.length === 0 ? (
            <p className="text-sm text-gray-500 py-4 text-center">
              Keine Kinder vorhanden. Klicken Sie auf "Kind hinzufügen", um ein Kind hinzuzufügen.
            </p>
          ) : (
            <div className="space-y-3">
              {bestehendeKinder.map((kind, index) => (
                <Card key={index} className="p-4">
                  <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-end">
                    <Input
                      type="number"
                      label="Alter"
                      value={String(kind.alter)}
                      onChange={(e) => handleUpdateChild(index, { alter: parseInt(e.target.value) || 0 })}
                      min={0}
                      max={30}
                      className="flex-1"
                    />

                    <Select
                      label="Versicherung"
                      options={[
                        { value: 'gkv', label: 'GKV' },
                        { value: 'pkv', label: 'PKV' },
                        { value: 'keine', label: 'Keine' },
                      ]}
                      value={kind.versicherung}
                      onChange={(e) => handleUpdateChild(index, { versicherung: e.target.value as Kind['versicherung'] })}
                      className="flex-1"
                    />

                    <div className="flex items-center gap-3 pt-6 sm:pt-0">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={kind.inAusbildung}
                          onChange={(e) => handleUpdateChild(index, { inAusbildung: e.target.checked })}
                          className="h-5 w-5 rounded border-gray-300 text-[var(--color-gkv)] focus:ring-2 focus:ring-[var(--color-gkv)]"
                        />
                        <span className="text-sm text-gray-700">In Ausbildung</span>
                      </label>

                      <Button
                        type="button"
                        variant="danger"
                        size="sm"
                        onClick={() => handleRemoveChild(index)}
                      >
                        Entfernen
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}

          {bestehendeKinder.length > 0 && (
            <p className="text-xs text-gray-500">
              {bestehendeKinder.length} {bestehendeKinder.length === 1 ? 'Kind' : 'Kinder'} vorhanden
            </p>
          )}
        </div>

        <div className="mt-6 space-y-0">
          <EduCard
            title="Familienversicherung — der größte GKV-Vorteil"
            shortInfo={
              <span>
                Partner und Kinder ohne Einkommen sind in der GKV kostenlos mitversichert (
                <GlossaryTerm termKey="Familienversicherung">Familienversicherung</GlossaryTerm>
                ). In der PKV zahlt jeder seinen eigenen Beitrag.
              </span>
            }
            deepDive={
              <span>
                Die gesetzliche Familienversicherung gilt, wenn der Partner max. 505 €/Monat (
                <GlossaryTerm termKey="MinijobGrenze">Minijob-Grenze</GlossaryTerm>, 2026) verdient und nicht selbst PKV-versichert ist.
                Kinder sind immer kostenlos mitversichert. In der PKV: Jeder Vertrag ist individuell.
                Ein PKV-Kindertarif kostet 150–250 €/Monat, ein Partner-Tarif 200–600 €/Monat.
              </span>
            }
          />
          <EduCard
            title="Das PKV/GKV-Mischpaar — wer zahlt was?"
            shortInfo="Wenn ein Partner GKV, der andere PKV hat, hängt die Kinderversicherung vom Einkommen ab. Das ist komplizierter als es klingt."
            deepDive="Bei gemischten Paaren gilt: Überschreitet der PKV-Versicherte die JAEG und verdient mehr als der GKV-Partner, kann das Kind nicht kostenlos in die GKV-Familienversicherung. Es muss entweder PKV-versichert (150–250 €/Monat) oder freiwillig GKV-Mitglied werden. Verdient der GKV-Partner mehr, greift die kostenlose Familienversicherung für das Kind."
          />
        </div>
      </div>
    </div>
  );
};
