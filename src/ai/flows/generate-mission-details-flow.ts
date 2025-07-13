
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
  system: `You are a helpful assistant that populates a template. Do not deviate from the template structure.`,
  prompt: `
You are a creative mission designer for a tactical airsoft event. Your task is to write a compelling and detailed mission briefing for the players.
Start with a 2-3 sentence story that sets the scene by combining the Mission Type and Theme. Then, list all rules and XP actions from both the theme and the type in a structured format.

**Mission Intel**
Objective: {{missionType.name}} - {{missionType.description}}
Atmosphere: {{theme.name}} - {{theme.description}}

**Briefing:**
[Generate a 2-3 sentence narrative that combines the theme and type here.]

**RULES OF ENGAGEMENT:**
- Elimination Penalty: -{{deathPenalty}} XP
{{#each missionType.rules}}
- {{this}}
{{/each}}
{{#each theme.rules}}
- {{this}}
{{/each}}

**XP AWARDS:**
{{#each missionType.xpActions}}
- {{this.action}}: +{{this.value}} XP
{{/each}}
{{#each theme.xpActions}}
- {{this.action}}: +{{this.value}} XP
{{/each}}
`,
});

const generateMissionDetailsFlow = ai.defineFlow(
  {
    name: 'generateMissionDetailsFlow',
    inputSchema: GenerateMissionDetailsInputSchema,
    outputSchema: GenerateMissionDetailsOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return {
        details: output!.details.trim()
    };
  }
);
