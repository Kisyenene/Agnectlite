'use server';

/**
 * @fileOverview Generates a short video from a listing image.
 *
 * - generateListingVideo - A function that handles the video generation.
 * - GenerateListingVideoInput - The input type for the generateListingVideo function.
 * - GenerateListingVideoOutput - The return type for the generateListingVideo function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';

const GenerateListingVideoInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of the listing, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
    title: z.string().describe('The title of the listing.'),
});
export type GenerateListingVideoInput = z.infer<typeof GenerateListingVideoInputSchema>;

const GenerateListingVideoOutputSchema = z.object({
  videoDataUri: z.string().describe('The generated video as a data URI.'),
});
export type GenerateListingVideoOutput = z.infer<typeof GenerateListingVideoOutputSchema>;

export async function generateListingVideo(input: GenerateListingVideoInput): Promise<GenerateListingVideoOutput> {
  return generateListingVideoFlow(input);
}


const generateListingVideoFlow = ai.defineFlow(
  {
    name: 'generateListingVideoFlow',
    inputSchema: GenerateListingVideoInputSchema,
    outputSchema: GenerateListingVideoOutputSchema,
  },
  async ({ photoDataUri, title }) => {
    
    let { operation } = await ai.generate({
        model: googleAI.model('veo-2.0-generate-001'),
        prompt: [
            {
                text: `Create a short, cinematic promotional video for a listing titled "${title}". Make the subject in the photo move subtly. Pan and zoom to create a dynamic feel.`,
            },
            {
                media: {
                    url: photoDataUri,
                },
            },
        ],
        config: {
            durationSeconds: 5,
            aspectRatio: '16:9',
        },
    });

    if (!operation) {
        throw new Error('Expected the model to return an operation');
    }

    // Wait until the operation completes.
    while (!operation.done) {
        // Wait for 5 seconds before checking again.
        await new Promise((resolve) => setTimeout(resolve, 5000));
        operation = await ai.checkOperation(operation);
    }

    if (operation.error) {
        throw new Error('Failed to generate video: ' + operation.error.message);
    }

    const video = operation.output?.message?.content.find((p) => !!p.media);
    if (!video || !video.media) {
        throw new Error('Failed to find the generated video in the operation output');
    }

    // The media URL from Veo is temporary and needs to be fetched and converted to a data URI.
    // The API key needs to be added for the fetch to succeed.
    const fetch = (await import('node-fetch')).default;
    const videoDownloadResponse = await fetch(
        `${video.media.url}&key=${process.env.GEMINI_API_KEY}`
    );

     if (!videoDownloadResponse.ok || !videoDownloadResponse.body) {
        throw new Error(`Failed to download video: ${videoDownloadResponse.statusText}`);
    }

    const videoBuffer = await videoDownloadResponse.buffer();
    const base64Video = videoBuffer.toString('base64');
    
    return {
        videoDataUri: `data:video/mp4;base64,${base64Video}`,
    };
  }
);
