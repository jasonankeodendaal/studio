/**
 * @fileOverview Schemas for the mission details generation flow.
 *
 * - GenerateMissionDetailsInput - The input type for the function.
 * - GenerateMissionDetailsOutput - The return type for the function.
 */

import { z } from 'zod';

export const GenerateMissionDetailsInputSchema = z.object({
  missionType: z.string().describe('The main objective of the mission (e.g., Capture the Flag, VIP Escort).'),
  missionTheme: z.string().describe('The atmospheric setting or story of the mission (e.g., Urban Raid, Zombie Outbreak).'),
});
export type GenerateMissionDetailsInput = z.infer<typeof GenerateMissionDetailsInputSchema>;

export const GenerateMissionDetailsOutputSchema = z.object({
  details: z.string().describe('A 2-3 sentence mission briefing that combines the objective and theme into a compelling narrative for players. It should include the situation, the main objective, and potential challenges.'),
});
export type GenerateMissionDetailsOutput = z.infer<typeof GenerateMissionDetailsOutputSchema>;
