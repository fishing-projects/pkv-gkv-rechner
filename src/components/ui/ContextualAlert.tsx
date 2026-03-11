import React from 'react';
import { Alert } from './Alert';
import type { EduTrigger, AlertSeverity } from '../../types/edu';

const severityToVariant: Record<AlertSeverity, 'warning' | 'info' | 'success' | 'error'> = {
  warning: 'error',
  caution: 'warning',
  info: 'info',
  success: 'success',
};

interface ContextualAlertProps {
  triggers: EduTrigger[];
  className?: string;
}

export const ContextualAlert: React.FC<ContextualAlertProps> = ({
  triggers,
  className = '',
}) => {
  if (triggers.length === 0) return null;

  return (
    <div className={`flex flex-col gap-2 mb-4 ${className}`}>
      {triggers.map((trigger) => (
        <Alert
          key={trigger.id}
          variant={severityToVariant[trigger.severity]}
        >
          {trigger.text}
        </Alert>
      ))}
    </div>
  );
};

export type { ContextualAlertProps };
