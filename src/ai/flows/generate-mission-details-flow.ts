
'use server';
/**
 * @fileOverview This file is no longer used for mission generation.
 * The logic has been moved to the AddMissionForm component for automatic generation.
 */

import { ai } from '@/ai/genkit';
import { GenerateMissionDetailsInputSchema, GenerateMissionDetailsOutputSchema, type GenerateMissionDetailsInput, type GenerateMissionDetailsOutput } from '@/ai/schemas/mission-details-schema';


export async function generateMissionDetails(input: GenerateMissionDetailsInput): Promise<GenerateMissionDetailsOutput> {
  // This function is deprecated and should not be used.
  // The logic is now handled client-side in AddMissionForm.tsx
  return Promise.resolve({ details: "Please select a mission type and theme in the form." });
}

const prompt = ai.definePrompt({
  name: 'generateMissionDetailsPrompt',
  input: { schema: GenerateMissionDetailsInputSchema },
  output: { schema: GenerateMissionDetailsOutputSchema },
  system: `This prompt is deprecated and should not be used.`,
  prompt: `This prompt is deprecated and should not be used.`,
});

const generateMissionDetailsFlow = ai.defineFlow(
  {
    name: 'generateMissionDetailsFlow',
    inputSchema: GenerateMissionDetailsInputSchema,
    outputSchema: GenerateMissionDetailsOutputSchema,
  },
  async (input) => {
    return {
        details: "This flow is deprecated."
    };
  }
);
