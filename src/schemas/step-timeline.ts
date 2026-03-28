import { z } from 'zod';

/** Timeline-Schema — Step ist optional, kann ohne Events weitergehen */
export const stepTimelineSchema = z.object({
  events: z.array(
    z.object({
      uid: z.string(),
      type: z.enum(['sabbatical', 'gruendung', 'kind', 'teilzeit', 'heirat', 'immobilie']),
      age: z.number().min(18).max(70),
      details: z.record(z.string(), z.unknown()).optional(),
    }),
  ),
});

export type StepTimelineData = z.infer<typeof stepTimelineSchema>;
