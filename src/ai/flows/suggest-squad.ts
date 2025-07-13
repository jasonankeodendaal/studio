// src/ai/flows/suggest-squad.ts
'use server';

/**
 * @fileOverview A squad formation suggestion AI agent.
 *
 * - suggestSquad - A function that handles the squad suggestion process.
 * - SuggestSquadInput - The input type for the suggestSquad function.
 * - SuggestSquadOutput - The return type for the suggestSquad function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestSquadInputSchema = z.object({
  missionDetails: z.string().describe('Details of the mission including terrain, objectives and known enemy presence.'),
  availableMembers: z.array(
    z.object({
      name: z.string().describe('Name of the team member.'),
      skills: z.array(z.string()).describe('List of skills this member possesses.'),
      experience: z.string().describe('Description of member experience'),
      preferredRoles: z.array(z.string()).describe('Preferred roles within a squad.')
    })
  ).describe('List of available team members and their attributes.'),
  squadSize: z.number().int().min(1).describe('The desired size of the squad.')
});
export type SuggestSquadInput = z.infer<typeof SuggestSquadInputSchema>;

const SuggestSquadOutputSchema = z.object({
  suggestedSquad: z.array(
    z.object({
      name: z.string().describe('Name of the selected team member.'),
      justification: z.string().describe('Explanation of why this member was selected.')
    })
  ).describe('A list of suggested team members for the squad and the reasons for their selection.'),
  squadBalanceAnalysis: z.string().describe('An analysis of the overall balance and potential strengths/weaknesses of the suggested squad.')
});
export type SuggestSquadOutput = z.infer<typeof SuggestSquadOutputSchema>;

export async function suggestSquad(input: SuggestSquadInput): Promise<SuggestSquadOutput> {
  return suggestSquadFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestSquadPrompt',
  input: {schema: SuggestSquadInputSchema},
  output: {schema: SuggestSquadOutputSchema},
  prompt: `You are a tactical advisor for airsoft missions. Based on the mission details and available team members, suggest a balanced squad.

Mission Details: {{{missionDetails}}}

Available Members:
{{#each availableMembers}}
  - Name: {{name}}
    Skills: {{#each skills}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}
    Experience: {{experience}}
    Preferred Roles: {{#each preferredRoles}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}
{{/each}}

Desired Squad Size: {{{squadSize}}}

Consider each member's skills, experience, and preferred roles to create a squad that is well-suited for the mission. Provide a justification for each member selected, and an overall analysis of the squad's balance.

Output the suggested squad in the following format:

Suggested Squad:
[
  {
    "name": "Member Name",
    "justification": "Explanation of why this member was selected."
  },
  ...
]

Squad Balance Analysis: [Analysis of the squad's strengths and weaknesses] `,
});

const suggestSquadFlow = ai.defineFlow(
  {
    name: 'suggestSquadFlow',
    inputSchema: SuggestSquadInputSchema,
    outputSchema: SuggestSquadOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
