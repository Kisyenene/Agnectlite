'use server';

/**
 * @fileOverview Analyzes a product image to extract details.
 *
 * - analyzeProductImage - A function that handles the product image analysis.
 * - AnalyzeProductImageInput - The input type for the analyzeProductImage function.
 * - AnalyzeProductImageOutput - The return type for the analyzeProductImage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeProductImageInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of the product, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type AnalyzeProductImageInput = z.infer<typeof AnalyzeProductImageInputSchema>;

const AnalyzeProductImageOutputSchema = z.object({
    productName: z.string().describe('The name of the product identified in the image.'),
    category: z.string().describe('The category of the product. e.g., Seeds, Fertilizer, Equipment, Produce.'),
    description: z.string().describe('A brief, compelling description of the product for a marketplace listing.'),
});
export type AnalyzeProductImageOutput = z.infer<typeof AnalyzeProductImageOutputSchema>;

export async function analyzeProductImage(input: AnalyzeProductImageInput): Promise<AnalyzeProductImageOutput> {
  return analyzeProductImageFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeProductImagePrompt',
  input: {schema: AnalyzeProductImageInputSchema},
  output: {schema: AnalyzeProductImageOutputSchema},
  prompt: `You are an expert in agricultural products. Analyze the provided image of a product and extract the following details. The product is for a marketplace in Uganda.

- Identify the product name.
- Determine the most appropriate category (e.g., Seeds, Fertilizer, Equipment, Produce).
- Write a short, appealing description for the product to be listed on a marketplace.

Photo: {{media url=photoDataUri}}`,
});

const analyzeProductImageFlow = ai.defineFlow(
  {
    name: 'analyzeProductImageFlow',
    inputSchema: AnalyzeProductImageInputSchema,
    outputSchema: AnalyzeProductImageOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
