/**
 * @fileOverview Schemas for the mission details generation flow.
 *
 * - GenerateMissionDetailsInput - The input type for the function.
 * - GenerateMissionDetailsOutput - The return type for the function.
 */

import { z } from 'zod';

const XPActionSchema = z.object({
  action: z.string(),
  value: z.number(),
});

const MissionTypeSchema = z.object({
  id: z.string().optional(),
  name: z.string(),
  description: z.string(),
  rules: z.array(z.string()),
  xpActions: z.array(XPActionSchema),
});

const ThemeSchema = z.object({
    id: z.string().optional(),
    name: z.string(),
    description: z.string(),
    rules: z.array(z.string()),
    xpActions: z.array(XPActionSchema),
});


export const GenerateMissionDetailsInputSchema = z.object({
  missionType: MissionTypeSchema.describe('The full Mission Type object, including rules and XP actions.'),
  theme: ThemeSchema.describe('The full Theme object, including rules and XP actions.'),
  deathPenalty: z.number().describe('The XP penalty for being eliminated.'),
});
export type GenerateMissionDetailsInput = z.infer<typeof GenerateMissionDetailsInputSchema>;

export const GenerateMissionDetailsOutputSchema = z.object({
  details: z.string().describe('A complete mission briefing that combines the objective and theme into a compelling narrative for players, including a full list of rules and potential XP awards.'),
});
export type GenerateMissionDetailsOutput = z.infer<typeof GenerateMissionDetailsOutputSchema>;
