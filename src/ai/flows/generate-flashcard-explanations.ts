'use server';

/**
 * @fileOverview Generates detailed explanations for flashcard concepts using AI.
 *
 * - generateFlashcardExplanations - A function that generates explanations for a given concept.
 * - GenerateFlashcardExplanationsInput - The input type for the generateFlashcardExplanations function.
 * - GenerateFlashcardExplanationsOutput - The return type for the generateFlashcardExplanations function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateFlashcardExplanationsInputSchema = z.object({
  concept: z.string().describe('The key concept from the flashcard to explain.'),
});
export type GenerateFlashcardExplanationsInput = z.infer<typeof GenerateFlashcardExplanationsInputSchema>;

const GenerateFlashcardExplanationsOutputSchema = z.object({
  explanation: z.string().describe('A detailed explanation of the concept.'),
});
export type GenerateFlashcardExplanationsOutput = z.infer<typeof GenerateFlashcardExplanationsOutputSchema>;

export async function generateFlashcardExplanations(input: GenerateFlashcardExplanationsInput): Promise<GenerateFlashcardExplanationsOutput> {
  return generateFlashcardExplanationsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateFlashcardExplanationsPrompt',
  input: {schema: GenerateFlashcardExplanationsInputSchema},
  output: {schema: GenerateFlashcardExplanationsOutputSchema},
  prompt: `You are an expert educator skilled at explaining complex topics in simple terms.
  Your task is to provide a clear and concise explanation of the following concept for a flashcard:
  
  Concept: {{{concept}}}
  
  Explanation:`,
});

const generateFlashcardExplanationsFlow = ai.defineFlow(
  {
    name: 'generateFlashcardExplanationsFlow',
    inputSchema: GenerateFlashcardExplanationsInputSchema,
    outputSchema: GenerateFlashcardExplanationsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
