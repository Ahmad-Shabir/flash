'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import type { Deck, Flashcard } from '@/lib/types';
import { saveDeck } from '@/lib/decks';
import { Upload, BookCopy, Save } from 'lucide-react';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const heroImage = PlaceHolderImages.find((img) => img.id === 'hero-image');

export default function Home() {
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [deckName, setDeckName] = useState('');
  const [deckCategory, setDeckCategory] = useState('');
  const [fileName, setFileName] = useState('');
  const router = useRouter();
  const { toast } = useToast();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setFileName(file.name);
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result as string;
        try {
          const parsedCards = parseCSV(text);
          if (parsedCards.length === 0) {
            throw new Error('CSV is empty or invalid. Ensure it has "term" and "definition" columns.');
          }
          setCards(parsedCards);
          toast({
            title: 'CSV Parsed',
            description: `${parsedCards.length} cards were loaded.`,
          });
        } catch (error: any) {
          toast({
            variant: 'destructive',
            title: 'Error Parsing CSV',
            description: error.message,
          });
          setCards([]);
          setFileName('');
        }
      };
      reader.readAsText(file);
    }
  };

  const parseCSV = (text: string): Flashcard[] => {
    const lines = text.trim().split('\n');
    const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
    const termIndex = headers.indexOf('term');
    const definitionIndex = headers.indexOf('definition');

    if (termIndex === -1 || definitionIndex === -1) {
      throw new Error('CSV must contain "term" and "definition" headers.');
    }
    
    return lines.slice(1).map((line, index) => {
      const values = line.split(',');
      return {
        id: `${Date.now()}-${index}`,
        term: values[termIndex]?.trim() || '',
        definition: values[definitionIndex]?.trim() || '',
      };
    }).filter(card => card.term && card.definition);
  };


  const handleSaveDeck = () => {
    if (!deckName.trim()) {
      toast({
        variant: 'destructive',
        title: 'Validation Error',
        description: 'Please enter a name for your deck.',
      });
      return;
    }

    const newDeck: Deck = {
      id: `${Date.now()}`,
      name: deckName,
      cards: cards,
      category: deckCategory.trim() || 'Uncategorized',
    };

    saveDeck(newDeck);
    toast({
      title: 'Deck Saved!',
      description: `The "${deckName}" deck has been saved.`,
    });
    router.push(`/decks/${newDeck.id}`);
  };

  return (
    <div className="container mx-auto max-w-4xl py-8">
      {cards.length === 0 ? (
        <Card className="overflow-hidden text-center">
          <CardHeader className="p-0">
            {heroImage && (
              <div className="relative h-60 w-full">
                <Image
                  src={heroImage.imageUrl}
                  alt={heroImage.description}
                  fill
                  className="object-cover"
                  data-ai-hint={heroImage.imageHint}
                />
              </div>
            )}
            <div className="p-6">
              <CardTitle className="text-4xl font-headline">Welcome to FlashForge</CardTitle>
              <CardDescription className="mt-2 text-lg">
                Create flashcard decks instantly from your CSV files.
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <Label htmlFor="csv-upload" className="mx-auto flex cursor-pointer flex-col items-center justify-center gap-4 rounded-lg border-2 border-dashed border-primary/50 p-12 text-center transition hover:bg-accent/20">
              <Upload className="h-12 w-12 text-primary" />
              <span className="font-semibold text-primary">Click to upload a CSV file</span>
              <span className="text-sm text-muted-foreground">(.csv with 'term' and 'definition' columns)</span>
            </Label>
            <Input id="csv-upload" type="file" accept=".csv" className="sr-only" onChange={handleFileChange} />
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-3xl">
              <BookCopy className="h-8 w-8 text-primary" />
              Create Your New Deck
            </CardTitle>
            <CardDescription>
              Loaded {cards.length} cards from {fileName}. Name your deck to save it.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="deck-name" className="text-lg">Deck Name</Label>
              <Input
                id="deck-name"
                type="text"
                value={deckName}
                onChange={(e) => setDeckName(e.target.value)}
                placeholder="e.g., Spanish Vocabulary"
                className="text-lg"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="deck-category" className="text-lg">Category (Optional)</Label>
              <Input
                id="deck-category"
                type="text"
                value={deckCategory}
                onChange={(e) => setDeckCategory(e.target.value)}
                placeholder="e.g., Languages"
                className="text-lg"
              />
            </div>

            <div>
              <h3 className="mb-2 font-semibold">Card Preview:</h3>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3">
                {cards.slice(0, 3).map((card, index) => (
                  <Card key={index} className="p-3">
                    <p className="font-semibold truncate">{card.term}</p>
                    <p className="text-sm text-muted-foreground truncate">{card.definition}</p>
                  </Card>
                ))}
              </div>
            </div>

            <Button size="lg" className="w-full" onClick={handleSaveDeck} disabled={!deckName.trim()}>
              <Save className="mr-2 h-5 w-5" />
              Save Deck
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
