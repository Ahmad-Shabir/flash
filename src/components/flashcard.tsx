'use client';

import { useState } from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import type { Flashcard } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { BrainCircuit, FlipVertical, Loader2 } from 'lucide-react';
import { enrichCardAction } from '@/app/actions';

interface FlashcardComponentProps {
  card: Flashcard;
  onEnhance: (cardId: string, enhancedData: Partial<Flashcard>) => void;
}

export default function FlashcardComponent({ card, onEnhance }: FlashcardComponentProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const { toast } = useToast();

  const handleFlip = () => setIsFlipped(!isFlipped);

  const handleEnhanceClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsEnhancing(true);
    try {
      const result = await enrichCardAction({ term: card.term, definition: card.definition });
      if (result) {
        onEnhance(card.id, {
          definition: result.enhancedDefinition,
          imageUrl: result.imageUrl
        });
        toast({
          title: 'Card Enhanced!',
          description: 'The content has been updated with AI.',
        });
      }
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Enhancement Failed',
        description: 'Could not enhance the card at this time.',
      });
    } finally {
      setIsEnhancing(false);
    }
  };

  const Face = ({ children, isFront }: { children: React.ReactNode; isFront: boolean }) => (
    <div
      className={cn(
        'absolute inset-0 flex h-full w-full flex-col rounded-xl border bg-gradient-to-br from-card to-secondary/20 text-card-foreground shadow-lg backface-hidden',
        !isFront && 'rotate-y-180'
      )}
    >
      {children}
    </div>
  );

  return (
    <div className="perspective w-full h-96">
      <div
        className={cn('relative h-full w-full preserve-3d transition-transform duration-700', isFlipped && 'rotate-y-180')}
        onClick={handleFlip}
        role="button"
        tabIndex={0}
        aria-label={`Flashcard: ${card.term}. Click to flip.`}
      >
        {/* Front Face */}
        <Face isFront>
          <div className="w-full h-full flex flex-col items-center justify-center text-center overflow-y-auto p-8">
            {card.imageUrl && (
              <div className="relative h-32 w-full mb-4 shrink-0">
                  <Image src={card.imageUrl} alt={card.term} fill className="object-contain" />
                </div>
            )}
            <h2 className="text-2xl md:text-3xl font-bold break-words">{card.term}</h2>
          </div>
          <div className="absolute bottom-4 inset-x-0 flex items-center justify-center gap-2">
             <FlipVertical className="h-4 w-4 text-muted-foreground/70" />
             <span className="text-xs text-muted-foreground/70">Click to flip</span>
          </div>
        </Face>

        {/* Back Face */}
        <Face isFront={false}>
          <div className="w-full h-full flex flex-col items-center justify-center text-center overflow-y-auto p-8">
            <p className="text-lg md:text-xl break-words">{card.definition}</p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleEnhanceClick}
            disabled={isEnhancing}
            className="absolute bottom-4 left-4"
          >
            {isEnhancing ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <BrainCircuit className="mr-2 h-4 w-4" />
            )}
            Enhance with AI
          </Button>
           <div className="absolute bottom-4 inset-x-0 flex items-center justify-center gap-2">
             <FlipVertical className="h-4 w-4 text-muted-foreground/70" />
             <span className="text-xs text-muted-foreground/70">Click to flip</span>
          </div>
        </Face>
      </div>
    </div>
  );
}
