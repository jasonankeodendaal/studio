
'use server';
/**
 * @fileOverview An AI flow for generating marketing images.
 *
 * - generateMarketingImage - A function that handles the image generation process.
 * - GenerateMarketingImageInput - The input type for the function.
 * - GenerateMarketingImageOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

export const GenerateMarketingImageInputSchema = z.object({
  prompt: z.string().describe('A detailed text description of the desired image content, style, and mood.'),
  width: z.number().describe('The desired width of the image in pixels.'),
  height: z.number().describe('The desired height of the image in pixels.'),
  referencePhotoDataUri: z
    .string()
    .optional()
    .describe(
      "An optional reference photo as a data URI to influence the generation. Must include a MIME type and use Base64 encoding. Format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type GenerateMarketingImageInput = z.infer<typeof GenerateMarketingImageInputSchema>;

export const GenerateMarketingImageOutputSchema = z.object({
  imageUrl: z.string().describe("The generated image, returned as a data URI."),
});
export type GenerateMarketingImageOutput = z.infer<typeof GenerateMarketingImageOutputSchema>;

export async function generateMarketingImage(input: GenerateMarketingImageInput): Promise<GenerateMarketingImageOutput> {
  return generateMarketingImageFlow(input);
}

const generateMarketingImageFlow = ai.defineFlow(
  {
    name: 'generateMarketingImageFlow',
    inputSchema: GenerateMarketingImageInputSchema,
    outputSchema: GenerateMarketingImageOutputSchema,
  },
  async (input) => {
    
    const promptParts: (string | { media: { url: string } })[] = [{ text: input.prompt }];

    if (input.referencePhotoDataUri) {
        promptParts.unshift({ media: { url: input.referencePhotoDataUri } });
        promptParts.push({ text: "Use the provided image as a strong reference for style, subject, and composition."})
    }
    
    const { media } = await ai.generate({
      // IMPORTANT: This specific model is required for image generation.
      model: 'googleai/gemini-2.0-flash-preview-image-generation',
      prompt: input.referencePhotoDataUri 
        ? [ { media: { url: input.referencePhotoDataUri } }, { text: input.prompt } ]
        : input.prompt,
      config: {
        responseModalities: ['IMAGE'], // Request only an image response
        output: {
            image: {
                // We must provide output format, width, and height.
                format: "png",
                width: input.width,
                height: input.height
            }
        }
      },
       // Lowering safety thresholds slightly for creative/military contexts
      safetySettings: [
        { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
        { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
        { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
        { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
      ],
    });

    if (!media?.url) {
      throw new Error('Image generation failed to produce an output.');
    }

    return { imageUrl: media.url };
  }
);
