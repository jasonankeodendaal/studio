
'use server';
/**
 * @fileOverview An AI flow for generating marketing images.
 *
 * - generateMarketingImage - A function that handles the image generation process.
 */

import { ai } from '@/ai/genkit';
import { 
    GenerateMarketingImageInputSchema, 
    GenerateMarketingImageOutputSchema, 
    type GenerateMarketingImageInput, 
    type GenerateMarketingImageOutput 
} from '@/ai/schemas/marketing-image-schema';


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
    
    const promptParts: (string | { media: { url: string } } | { text: string })[] = [{ text: input.prompt }];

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
