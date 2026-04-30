import { z } from "zod";

export const contextTagSchema = z.enum(["study", "work", "life", "other"]);
export const moodStateSchema = z.enum(["calm", "low", "stuck", "warming", "proud"]);
export const responseTypeSchema = z.enum(["did_it", "still_hard"]);

export const checkInRequestSchema = z.object({
  anonymousId: z.string().min(8),
  message: z.string().min(1).max(240),
  frictionLevel: z.number().int().min(1).max(5),
  contextTag: contextTagSchema,
  stageMood: moodStateSchema.optional()
});

export const checkInResponseSchema = z.object({
  sessionId: z.string(),
  assessment: z.object({
    moodState: moodStateSchema,
    resistanceReason: z.string(),
    validationMessage: z.string(),
    microAction: z.string(),
    visualState: moodStateSchema
  })
});

export const respondRequestSchema = z.object({
  anonymousId: z.string().min(8),
  responseType: responseTypeSchema,
  contextTag: contextTagSchema,
  currentMoodState: moodStateSchema,
  lastMicroAction: z.string().min(1),
  trailingStuckCount: z.number().int().min(0)
});

export const respondResponseSchema = z.object({
  sessionId: z.string(),
  assessment: z.object({
    moodState: moodStateSchema,
    resistanceReason: z.string(),
    validationMessage: z.string(),
    microAction: z.string(),
    visualState: moodStateSchema
  })
});

export const historyQuerySchema = z.object({
  anonymousId: z.string().min(8)
});

export type CheckInRequest = z.infer<typeof checkInRequestSchema>;
export type CheckInResponse = z.infer<typeof checkInResponseSchema>;
export type RespondRequest = z.infer<typeof respondRequestSchema>;
export type RespondResponse = z.infer<typeof respondResponseSchema>;
