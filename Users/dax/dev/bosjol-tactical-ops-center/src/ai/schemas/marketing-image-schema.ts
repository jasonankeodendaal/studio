/**
 * @fileOverview Schemas for the marketing image generation flow.
 */
import { z } from 'zod';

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
