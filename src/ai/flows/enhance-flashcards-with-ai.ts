'use server';
/**
 * @fileOverview Enhances flashcards with AI-generated content like images and definitions.
 *
 * - enhanceFlashcard - A function that enhances a flashcard using AI.
 * - EnhanceFlashcardInput - The input type for the enhanceFlashcard function.
 * - EnhanceFlashcardOutput - The return type for the enhanceFlashcard function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const EnhanceFlashcardInputSchema = z.object({
  term: z.string().describe('The term on the flashcard.'),
  definition: z.string().describe('The current definition on the flashcard.'),
});
export type EnhanceFlashcardInput = z.infer<typeof EnhanceFlashcardInputSchema>;

const EnhanceFlashcardOutputSchema = z.object({
  enhancedDefinition: z
    .string()
    .describe('The enhanced definition of the term, potentially with more details.'),
  imageUrl: z
    .string()
    .optional()
    .describe('An optional URL to an image related to the term.'),
});
export type EnhanceFlashcardOutput = z.infer<typeof EnhanceFlashcardOutputSchema>;

export async function enhanceFlashcard(input: EnhanceFlashcardInput): Promise<EnhanceFlashcardOutput> {
  return enhanceFlashcardFlow(input);
}

const getDefinition = ai.defineTool(
  {
    name: 'getDefinition',
    description: 'Retrieves the definition of a term from the internet.',
    inputSchema: z.object({
      term: z.string().describe('The term to define.'),
    }),
    outputSchema: z.string(),
  },
  async input => {
    // Simulate retrieving a definition from the internet.
    // In a real application, this would make an API call.
    return `Definition of ${input.term} from the internet.`;
  }
);

const generateImage = ai.defineTool(
  {
    name: 'generateImage',
    description: 'Generates an image URL for a given term.',
    inputSchema: z.object({
      term: z.string().describe('The term to generate an image for.'),
    }),
    outputSchema: z.string(),
  },
  async input => {
    // Simulate generating an image URL.
    // In a real application, this would call an image generation API.
    return `https://example.com/images/${input.term}.png`;
  }
);

const enhanceFlashcardPrompt = ai.definePrompt({
  name: 'enhanceFlashcardPrompt',
  input: {schema: EnhanceFlashcardInputSchema},
  output: {schema: EnhanceFlashcardOutputSchema},
  tools: [getDefinition, generateImage],
  prompt: `You are an AI flashcard enhancer. Given a term and its current definition, you can enhance the flashcard by:

  1.  Improving the definition using the getDefinition tool if the current definition is lacking.
  2.  Finding an appropriate image URL using the generateImage tool to visually represent the term.

  Term: {{{term}}}
  Current Definition: {{{definition}}}

  Enhanced Flashcard:
  `,
  system: `You can use the getDefinition tool to get a better definition of the term, and the generateImage tool to find an image URL for the term.
  If the current definition is good enough, just use it as is.  Only use the tools if you think the flashcard needs enhancing.
`,
});

const enhanceFlashcardFlow = ai.defineFlow(
  {
    name: 'enhanceFlashcardFlow',
    inputSchema: EnhanceFlashcardInputSchema,
    outputSchema: EnhanceFlashcardOutputSchema,
  },
  async input => {
    const {output} = await enhanceFlashcardPrompt(input);
    return output!;
  }
);
