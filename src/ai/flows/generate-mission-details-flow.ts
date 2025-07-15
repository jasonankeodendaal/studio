
'use server';
/**
 * @fileOverview An AI flow for generating compelling mission briefings.
 *
 * - generateMissionDetails - A function that handles the mission briefing generation.
 * - GenerateMissionDetailsInput - The input type for the function.
 * - GenerateMissionDetailsOutput - The return type for the function.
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
  system: `You are a creative mission designer for a tactical airsoft community named "BOSJOL Tactical Ops". Your task is to write an engaging and immersive mission briefing.

You will be given a mission type object and a theme object. Combine them into a cohesive and exciting narrative for the players.

**Briefing Structure:**
1.  **Mission Intel:** Start with a short, punchy paragraph that sets the scene based on the theme and mission type. What is the story? What is at stake?
2.  **Primary Objective:** Clearly state the main goal of the mission, derived from the mission type's name and description.
3.  **Rules of Engagement (ROE):** List all rules from both the mission type and the theme. Include the death penalty rule first.
4.  **XP Awards:** List all XP actions from both the mission type and the theme, formatted clearly so players know how to earn points.
5.  **Closing Statement:** End with a motivational and thematic closing line.

**Tone:** The tone should be serious, tactical, and a bit dramatic, like a real military briefing. Use strong action verbs.`,
  prompt: `
**Mission Type:** {{missionType.name}}
- Description: {{missionType.description}}
- Rules: {{#each missionType.rules}} - {{this}} {{/each}}
- XP Actions: {{#each missionType.xpActions}} - {{action}}: +{{value}} XP {{/each}}

**Theme:** {{theme.name}}
- Description: {{theme.description}}
- Rules: {{#each theme.rules}} - {{this}} {{/each}}
- XP Actions: {{#each theme.xpActions}} - {{action}}: +{{value}} XP {{/each}}

**Death Penalty:** -{{deathPenalty}} XP
`,
});

const generateMissionDetailsFlow = ai.defineFlow(
  {
    name: 'generateMissionDetailsFlow',
    inputSchema: GenerateMissionDetailsInputSchema,
    outputSchema: GenerateMissionDetailsOutputSchema,
  },
  async (input) => {
    const llmResponse = await prompt(input);
    const output = llmResponse.output;

    if (!output?.details) {
        throw new Error("AI failed to generate mission details.");
    }
    
    // The model will generate the full text based on the prompt instructions.
    return {
        details: output.details
    };
  }
);
