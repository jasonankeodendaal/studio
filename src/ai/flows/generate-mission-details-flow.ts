
'use server';
/**
 * @fileOverview Generates a mission briefing for an airsoft game.
 *
 * - generateMissionDetails - A function that creates a mission briefing.
 * - GenerateMissionDetailsInput - The input type for the function.
 * - GenerateMissionDetailsOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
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


export async function generateMissionDetails(input: GenerateMissionDetailsInput): Promise<GenerateMissionDetailsOutput> {
  return generateMissionDetailsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateMissionDetailsPrompt',
  input: { schema: GenerateMissionDetailsInputSchema },
  output: { schema: GenerateMissionDetailsOutputSchema },
  prompt: `You are a creative mission designer for a tactical airsoft event. Your task is to write a compelling mission briefing for the players.

Combine the mission objective (Mission Type) with the atmospheric setting (Mission Theme) to create an engaging narrative. The briefing should be 2-3 sentences long and clearly outline the situation, the main goal, and hint at the challenges ahead.

Mission Type: {{{missionType}}}
Mission Theme: {{{missionTheme}}}`,
});

const generateMissionDetailsFlow = ai.defineFlow(
  {
    name: 'generateMissionDetailsFlow',
    inputSchema: GenerateMissionDetailsInputSchema,
    outputSchema: GenerateMissionDetailsOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
