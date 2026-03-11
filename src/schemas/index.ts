export { step1Schema, type Step1Data } from './step1';
export { step2Schema, type Step2Data } from './step2';
export { step3Schema, type Step3Data } from './step3';
export { step4Schema, type Step4Data } from './step4';
export { step5Schema, type Step5Data } from './step5';
export { step6Schema, type Step6Data } from './step6';
export { step8Schema, type Step8Data } from './step8';

import type { Step1Data } from './step1';
import type { Step2Data } from './step2';
import type { Step3Data } from './step3';
import type { Step4Data } from './step4';
import type { Step5Data } from './step5';
import type { Step6Data } from './step6';
import type { Step8Data } from './step8';

export type AllStepData = Step1Data &
  Step2Data &
  Step3Data &
  Step4Data &
  Step5Data &
  Step6Data &
  Step8Data;

import { step1Schema } from './step1';
import { step2Schema } from './step2';
import { step3Schema } from './step3';
import { step4Schema } from './step4';
import { step5Schema } from './step5';
import { step6Schema } from './step6';
import { step8Schema } from './step8';
import type { ZodType } from 'zod';

/** Array of step schemas indexed by step number (0-6) */
export const stepSchemas: ZodType[] = [
  step1Schema,
  step2Schema,
  step3Schema,
  step4Schema,
  step5Schema,
  step6Schema,
  step8Schema,
];
