'use server';

import { enhanceFlashcard } from '@/ai/flows/enhance-flashcards-with-ai';
import type { EnhanceFlashcardInput, EnhanceFlashcardOutput } from '@/ai/flows/enhance-flashcards-with-ai';

export async function enrichCardAction(
  input: EnhanceFlashcardInput
): Promise<EnhanceFlashcardOutput | null> {
  try {
    const output = await enhanceFlashcard(input);
    return output;
  } catch (error) {
    console.error('Error enhancing flashcard:', error);
    // In a real app, you might want to throw a more specific error
    // or return a structured error response.
    return null;
  }
}
