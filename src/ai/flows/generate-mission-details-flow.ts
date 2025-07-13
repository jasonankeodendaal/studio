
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
  prompt: `You are a creative mission designer for a tactical airsoft event. Your task is to write a compelling and detailed mission briefing for the players.

Combine the Mission Type (the objective) with the Mission Theme (the atmosphere) to create an engaging narrative. The briefing should start with a 2-3 sentence story that sets the scene. Then, clearly list all rules and XP actions from both the theme and the type in a structured format.

**Mission Type:** {{missionType.name}} - {{missionType.description}}
**Mission Theme:** {{theme.name}} - {{theme.description}}

**Generated Briefing:**
[Start with your 2-3 sentence narrative here, combining the theme and type]

**RULES OF ENGAGEMENT:**
- Elimination Penalty: {{deathPenalty}} XP
{{#each missionType.rules}}
- {{this}}
{{/each}}
{{#each theme.rules}}
- {{this}}
{{/each}}

**XP AWARDS:**
{{#each missionType.xpActions}}
- {{this.action}}: {{this.value}} XP
{{/each}}
{{#each theme.xpActions}}
- {{this.action}}: {{this.value}} XP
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
    return output!;
  }
);
