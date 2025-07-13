"use server";

import { suggestSquad, SuggestSquadInput } from '@/ai/flows/suggest-squad';
import { z } from 'zod';

const actionSchema = z.object({
  missionDetails: z.string(),
  availableMembers: z.array(
    z.object({
      name: z.string(),
      skills: z.array(z.string()),
      experience: z.string(),
      preferredRoles: z.array(z.string()),
    })
  ),
  squadSize: z.number().int().min(1),
});

export async function generateSquadAction(input: SuggestSquadInput) {
  try {
    const validatedInput = actionSchema.parse(input);
    const result = await suggestSquad(validatedInput);
    return { success: true, data: result };
  } catch (error) {
    console.error("Error in generateSquadAction:", error);
    if (error instanceof z.ZodError) {
      return { success: false, error: "Invalid input provided." };
    }
    return { success: false, error: "Failed to generate squad suggestion." };
  }
}
