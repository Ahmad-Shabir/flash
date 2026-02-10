'use client';

import { useEffect, useState } from 'react';
import { notFound, useRouter } from 'next/navigation';
import { getDeckById, saveDeck, STORAGE_UPDATE_EVENT } from '@/lib/decks';
import type { Deck, Flashcard } from '@/lib/types';
import FlashcardComponent from '@/components/flashcard';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import Loading from '@/app/loading';

export default function DeckViewer({ deckId }: { deckId: string }) {
  const [deck, setDeck] = useState<Deck | null>(null);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const loadedDeck = getDeckById(deckId);
    if (loadedDeck) {
      setDeck(loadedDeck);
      setIsLoading(false);
    } else {
      // Allow a moment for storage to sync, then check again
      setTimeout(() => {
        const loadedDeckAgain = getDeckById(deckId);
        if (loadedDeckAgain) {
          setDeck(loadedDeckAgain);
        } else {
          notFound();
        }
        setIsLoading(false);
      }, 100);
    }

    const handleStorageUpdate = () => {
        const updatedDeck = getDeckById(deckId);
        if (updatedDeck) {
            setDeck(updatedDeck);
        }
    };
    
    window.addEventListener(STORAGE_UPDATE_EVENT, handleStorageUpdate);

    return () => {
        window.removeEventListener(STORAGE_UPDATE_EVENT, handleStorageUpdate);
    };
  }, [deckId]);

  const handleEnhancement = (cardId: string, enhancedData: Partial<Flashcard>) => {
    if (!deck) return;
    
    const updatedCards = deck.cards.map(card => {
        if (card.id === cardId) {
            return { ...card, ...enhancedData };
        }
        return card;
    });

    const updatedDeck = { ...deck, cards: updatedCards };
    saveDeck(updatedDeck);
  };

  if (isLoading || !deck) {
    return <Loading />;
  }
  
  const goToNextCard = () => {
    setCurrentCardIndex((prev) => (prev + 1) % deck.cards.length);
  };

  const goToPreviousCard = () => {
    setCurrentCardIndex((prev) => (prev - 1 + deck.cards.length) % deck.cards.length);
  };
  
  const currentCard = deck.cards[currentCardIndex];
  const progress = ((currentCardIndex + 1) / deck.cards.length) * 100;

  return (
    <div className="container mx-auto flex h-full max-w-3xl flex-col items-center justify-center gap-8">
       <div className="w-full">
        <h1 className="mb-2 text-center font-headline text-4xl font-bold">{deck.name}</h1>
        <div className="mb-4 text-center text-sm text-muted-foreground">
          Card {currentCardIndex + 1} of {deck.cards.length}
        </div>
        <Progress value={progress} className="mb-6 h-2" />
      </div>

      <FlashcardComponent 
        key={currentCard.id} 
        card={currentCard}
        onEnhance={handleEnhancement} 
      />
      
      <div className="mt-2 grid w-full max-w-md grid-cols-2 gap-4">
        <Button variant="outline" size="lg" onClick={goToPreviousCard}>
          <ArrowLeft className="mr-2 h-4 w-4" /> Previous
        </Button>
        <Button size="lg" onClick={goToNextCard}>
          Next <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
