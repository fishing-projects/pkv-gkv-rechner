import React, { useCallback } from 'react';
import { Button, Input, Slider, Card } from '../../ui';
import type { GeplantesKind } from '../../../types';
import { CURRENT_YEAR } from '../../../config/constants';

interface ChildrenPlannerProps {
  geplanteKinder: GeplantesKind[];
  onChange: (kinder: GeplantesKind[]) => void;
}

const ChildrenPlanner: React.FC<ChildrenPlannerProps> = ({
  geplanteKinder,
  onChange,
}) => {
  const handleAddChild = useCallback(() => {
    const newChild: GeplantesKind = {
      geplantesJahr: CURRENT_YEAR + 1,
      elternzeitMonate: 12,
      elternzeitPartnerMonate: 2,
      teilzeitWaehrendElternzeit: false,
      teilzeitProzent: 50,
    };

    onChange([...geplanteKinder, newChild]);
  }, [geplanteKinder, onChange]);

  const handleRemoveChild = useCallback(
    (index: number) => {
      const updated = geplanteKinder.filter((_, i) => i !== index);
      onChange(updated);
    },
    [geplanteKinder, onChange]
  );

  const handleUpdateChild = useCallback(
    (index: number, updates: Partial<GeplantesKind>) => {
      const updated = geplanteKinder.map((child, i) =>
        i === index ? { ...child, ...updates } : child
      );
      onChange(updated);
    },
    [geplanteKinder, onChange]
  );

  const handleYearChange = useCallback(
    (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
      const year = parseInt(e.target.value, 10);
      if (!isNaN(year)) {
        handleUpdateChild(index, { geplantesJahr: year });
      }
    },
    [handleUpdateChild]
  );

  const handleToggleTeilzeit = useCallback(
    (index: number) => {
      const child = geplanteKinder[index];
      handleUpdateChild(index, {
        teilzeitWaehrendElternzeit: !child.teilzeitWaehrendElternzeit,
      });
    },
    [geplanteKinder, handleUpdateChild]
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium text-gray-900">Geplante Kinder</h3>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={handleAddChild}
          aria-label="Kind hinzufügen"
        >
          + Kind hinzufügen
        </Button>
      </div>

      {geplanteKinder.length === 0 ? (
        <p className="text-sm text-gray-500 py-8 text-center">
          Noch keine Kinder geplant. Klicken Sie auf "Kind hinzufügen", um zu starten.
        </p>
      ) : (
        <div className="space-y-4">
          {geplanteKinder.map((child, index) => (
            <Card key={index} className="p-4">
              <div className="space-y-4">
                {/* Header with year and delete button */}
                <div className="flex items-center justify-between gap-4">
                  <Input
                    type="number"
                    label="Geplantes Jahr"
                    value={String(child.geplantesJahr)}
                    onChange={(e) => handleYearChange(index, e)}
                    min={CURRENT_YEAR}
                    max={CURRENT_YEAR + 30}
                    className="flex-1"
                  />
                  <Button
                    type="button"
                    variant="danger"
                    size="sm"
                    onClick={() => handleRemoveChild(index)}
                    aria-label={`Kind ${index + 1} entfernen`}
                    className="self-end mb-0.5"
                  >
                    Entfernen
                  </Button>
                </div>

                {/* Elternzeit sliders */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Slider
                    label="Ihre Elternzeit"
                    tooltip="Dauer Ihrer geplanten Elternzeit in Monaten"
                    min={0}
                    max={36}
                    step={1}
                    value={child.elternzeitMonate}
                    onChange={(value) =>
                      handleUpdateChild(index, { elternzeitMonate: value })
                    }
                    formatValue={(value) => `${value} Monate`}
                  />
                  <Slider
                    label="Elternzeit Partner"
                    tooltip="Dauer der geplanten Elternzeit Ihres Partners in Monaten"
                    min={0}
                    max={36}
                    step={1}
                    value={child.elternzeitPartnerMonate}
                    onChange={(value) =>
                      handleUpdateChild(index, { elternzeitPartnerMonate: value })
                    }
                    formatValue={(value) => `${value} Monate`}
                  />
                </div>

                {/* Teilzeit option */}
                <div className="border-t pt-4">
                  <label className="flex items-start gap-3 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={child.teilzeitWaehrendElternzeit}
                      onChange={() => handleToggleTeilzeit(index)}
                      className="mt-0.5 h-5 w-5 rounded border-gray-300 text-[var(--color-gkv)]
                        focus:ring-2 focus:ring-[var(--color-gkv)] focus:ring-offset-2 cursor-pointer"
                    />
                    <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900">
                      Teilzeit während Elternzeit
                    </span>
                  </label>

                  {child.teilzeitWaehrendElternzeit && (
                    <div className="mt-4 pl-8">
                      <Slider
                        label="Arbeitszeit in Teilzeit"
                        min={10}
                        max={80}
                        step={5}
                        value={child.teilzeitProzent}
                        onChange={(value) =>
                          handleUpdateChild(index, { teilzeitProzent: value })
                        }
                        formatValue={(value) => `${value}%`}
                      />
                    </div>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {geplanteKinder.length > 0 && (
        <p className="text-xs text-gray-500 mt-2">
          {geplanteKinder.length} {geplanteKinder.length === 1 ? 'Kind' : 'Kinder'} geplant
        </p>
      )}
    </div>
  );
};

export { ChildrenPlanner };
export type { ChildrenPlannerProps };
