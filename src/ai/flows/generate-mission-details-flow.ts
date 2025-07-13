
'use server';
/**
 * @fileOverview Generates a mission briefing for an airsoft game.
 *
 * - generateMissionDetails - A function that creates a mission briefing.
 */

import { ai } from '@/ai/genkit';
import { GenerateMissionDetailsInputSchema, GenerateMissionDetailsOutputSchema, type GenerateMissionDetailsInput, type GenerateMissionDetailsOutput } from '@/ai/schemas/mission-details-schema';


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
