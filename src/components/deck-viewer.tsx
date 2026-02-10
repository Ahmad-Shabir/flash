'use client';

import { useEffect, useState } from 'react';
import { notFound } from 'next/navigation';
import { getDeckById, saveDeck } from '@/lib/decks';
import type { Deck, Flashcard } from '@/lib/types';
import FlashcardComponent from '@/components/flashcard';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import Loading from '@/app/loading';

export default function DeckViewer({ deckId }: { deckId: string }) {
  const [deck, setDeck] = useState<Deck | null>(null);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadedDeck = getDeckById(deckId);
    if (loadedDeck) {
      setDeck(loadedDeck);
    } else {
      // Allow a moment for storage to sync, then check again
      setTimeout(() => {
        const loadedDeck = getDeckById(deckId);
        if (loadedDeck) {
          setDeck(loadedDeck);
        } else {
          notFound();
        }
        setIsLoading(false);
      }, 100);
    }
    setIsLoading(false);
  }, [deckId]);

  if (isLoading || !deck) {
    return <Loading />;
  }
  
  const handleEnhancement = (cardId: string, enhancedData: Partial<Flashcard>) => {
    setDeck(prevDeck => {
        if (!prevDeck) return null;

        const updatedCards = prevDeck.cards.map(card => {
            if (card.id === cardId) {
                return { ...card, ...enhancedData };
            }
            return card;
        });

        const updatedDeck = { ...prevDeck, cards: updatedCards };
        saveDeck(updatedDeck); // Persist changes
        return updatedDeck;
    });
  };

  const goToNextCard = () => {
    setCurrentCardIndex((prev) => (prev + 1) % deck.cards.length);
  };

  const goToPreviousCard = () => {
    setCurrentCardIndex((prev) => (prev - 1 + deck.cards.length) % deck.cards.length);
  };
  
  const currentCard = deck.cards[currentCardIndex];
  const progress = ((currentCardIndex + 1) / deck.cards.length) * 100;

  return (
    <div className="container mx-auto flex h-full max-w-2xl flex-col items-center justify-center gap-6">
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="text-center text-3xl font-headline">{deck.name}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-4 text-center text-sm text-muted-foreground">
            Card {currentCardIndex + 1} of {deck.cards.length}
          </div>
          <Progress value={progress} className="mb-6" />
          
          <FlashcardComponent 
            key={currentCard.id} 
            card={currentCard}
            onEnhance={handleEnhancement} 
          />
          
          <div className="mt-6 grid grid-cols-2 gap-4">
            <Button variant="outline" onClick={goToPreviousCard}>
              <ArrowLeft className="mr-2 h-4 w-4" /> Previous
            </Button>
            <Button onClick={goToNextCard}>
              Next <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
