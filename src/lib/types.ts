export interface Flashcard {
  id: string;
  term: string;
  definition: string;
  imageUrl?: string;
}

export interface Deck {
  id: string;
  name: string;
  cards: Flashcard[];
  category?: string;
}
