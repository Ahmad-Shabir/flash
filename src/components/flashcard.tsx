'use client';

import { useState } from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import type { Flashcard } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { BrainCircuit, FlipVertical, Loader2 } from 'lucide-react';
import { enrichCardAction } from '@/app/actions';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';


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
    if (isEnhancing) return;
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
      } else {
         throw new Error('No enhancement data returned.');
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
        'absolute inset-0 flex h-full w-full flex-col rounded-3xl border border-primary/20 bg-gradient-to-br from-card to-primary/10 text-card-foreground shadow-2xl shadow-primary/20 backface-hidden'
        ,
        !isFront && 'rotate-y-180'
      )}
    >
      {children}
    </div>
  );

  return (
    <div className="perspective h-[28rem] w-full">
      <div
        className={cn('relative h-full w-full preserve-3d transition-transform duration-700 ease-in-out', isFlipped && 'rotate-y-180')}
        onClick={handleFlip}
        role="button"
        tabIndex={0}
        aria-label={`Flashcard: ${card.term}. Click to flip.`}
      >
        {/* Front Face */}
        <Face isFront>
          <div className="flex h-full w-full flex-col items-center justify-center overflow-hidden p-10 text-center">
            {card.imageUrl && (
              <div className="relative mb-6 h-48 w-full shrink-0">
                  <Image src={card.imageUrl} alt={card.term} fill className="object-contain" />
                </div>
            )}
            <div className="min-h-0 flex-grow overflow-y-auto">
              <h2 className="break-words text-4xl font-bold">{card.term}</h2>
            </div>
          </div>
          <div className="pointer-events-none absolute inset-x-0 bottom-4 flex items-center justify-center gap-2">
             <FlipVertical className="h-4 w-4 text-muted-foreground/70" />
             <span className="text-xs text-muted-foreground/70">Click to flip</span>
          </div>
        </Face>

        {/* Back Face */}
        <Face isFront={false}>
          <div className="absolute right-4 top-4 z-10">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleEnhanceClick}
                    disabled={isEnhancing}
                  >
                    {isEnhancing ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <BrainCircuit className="h-5 w-5" />
                    )}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Enhance with AI</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
          <div className="flex h-full w-full flex-col items-center justify-center overflow-hidden p-10 text-center">
            <div className="min-h-0 flex-grow overflow-y-auto">
              <p className="whitespace-pre-wrap break-words text-2xl">{card.definition}</p>
            </div>
          </div>
           <div className="pointer-events-none absolute inset-x-0 bottom-4 flex items-center justify-center gap-2">
             <FlipVertical className="h-4 w-4 text-muted-foreground/70" />
             <span className="text-xs text-muted-foreground/70">Click to flip</span>
          </div>
        </Face>
      </div>
    </div>
  );
}
