import DeckViewer from '@/components/deck-viewer';

export default function DeckPage({ params }: { params: { deckId: string } }) {
  return <DeckViewer deckId={params.deckId} />;
}
