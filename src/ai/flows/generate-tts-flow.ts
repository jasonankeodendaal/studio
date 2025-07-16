
'use server';
/**
 * @fileOverview A flow for generating audio from text using Text-to-Speech (TTS).
 * 
 * - generateTts - A function that handles the text-to-speech conversion.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import wav from 'wav';

const GenerateTtsInputSchema = z.object({
  text: z.string().describe('The text to be converted to speech.'),
  voice: z.enum(['Algenib', 'Achernar', 'Enif', 'Hadar', 'Mimosa', 'Regulus']).default('Algenib'),
});
export type GenerateTtsInput = z.infer<typeof GenerateTtsInputSchema>;

const GenerateTtsOutputSchema = z.object({
  audioDataUri: z.string().describe('The generated audio as a data URI in WAV format.'),
});
export type GenerateTtsOutput = z.infer<typeof GenerateTtsOutputSchema>;

// Helper function to convert PCM audio buffer to WAV base64 string
async function toWav(
  pcmData: Buffer,
  channels = 1,
  rate = 24000,
  sampleWidth = 2
): Promise<string> {
  return new Promise((resolve, reject) => {
    const writer = new wav.Writer({
      channels,
      sampleRate: rate,
      bitDepth: sampleWidth * 8,
    });

    const bufs: Buffer[] = [];
    writer.on('error', reject);
    writer.on('data', (d) => bufs.push(d));
    writer.on('end', () => {
      resolve(Buffer.concat(bufs).toString('base64'));
    });

    writer.write(pcmData);
    writer.end();
  });
}

const generateTtsFlow = ai.defineFlow(
  {
    name: 'generateTtsFlow',
    inputSchema: GenerateTtsInputSchema,
    outputSchema: GenerateTtsOutputSchema,
  },
  async (input) => {
    const { media } = await ai.generate({
      model: 'googleai/gemini-2.5-flash-preview-tts',
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: input.voice },
          },
        },
      },
      prompt: input.text,
    });

    if (!media?.url) {
      throw new Error('TTS generation failed to produce an audio output.');
    }

    const audioBuffer = Buffer.from(media.url.substring(media.url.indexOf(',') + 1), 'base64');
    const wavBase64 = await toWav(audioBuffer);
    
    return {
      audioDataUri: `data:audio/wav;base64,${wavBase64}`,
    };
  }
);


export async function generateTts(input: GenerateTtsInput): Promise<GenerateTtsOutput> {
  return generateTtsFlow(input);
}
