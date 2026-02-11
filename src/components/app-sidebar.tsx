'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarTrigger,
  SidebarFooter
} from '@/components/ui/sidebar';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import Logo from '@/components/logo';
import { PlusCircle, BookCopy, Trash2 } from 'lucide-react';
import { getAllDecks, deleteDeck, STORAGE_UPDATE_EVENT } from '@/lib/decks';
import type { Deck } from '@/lib/types';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export default function AppSidebar() {
  const [decks, setDecks] = useState<Deck[]>([]);
  const pathname = usePathname();
  const router = useRouter();

  const loadDecks = () => {
    const savedDecks = getAllDecks();
    setDecks(savedDecks);
  };

  useEffect(() => {
    loadDecks();
    window.addEventListener(STORAGE_UPDATE_EVENT, loadDecks);
    return () => {
      window.removeEventListener(STORAGE_UPDATE_EVENT, loadDecks);
    };
  }, []);

  const handleDelete = (e: React.MouseEvent, deckId: string) => {
    e.preventDefault();
    e.stopPropagation();
    deleteDeck(deckId);
    if(pathname === `/decks/${deckId}`){
        router.push('/');
    }
  };

  const decksByCategory = decks.reduce((acc, deck) => {
    const category = deck.category || 'Uncategorized';
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(deck);
    return acc;
  }, {} as Record<string, Deck[]>);

  const sortedCategories = Object.keys(decksByCategory).sort();

  return (
    <Sidebar className="border-r">
      <SidebarHeader>
        <div className="flex items-center gap-2">
          <Logo />
          <SidebarTrigger className="ml-auto" />
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          <SidebarMenuItem>
            <Button variant="default" className="w-full justify-start" asChild>
              <Link href="/">
                <PlusCircle className="mr-2 h-4 w-4" />
                New Deck
              </Link>
            </Button>
          </SidebarMenuItem>
        </SidebarMenu>
        <Separator className="my-4" />

        {decks.length > 0 ? (
            <Accordion type="multiple" defaultValue={sortedCategories} className="w-full px-2">
                {sortedCategories.map((category) => (
                    <AccordionItem value={category} key={category} className="border-none">
                        <AccordionTrigger className="px-2 py-2 text-sm font-semibold text-muted-foreground hover:no-underline rounded-md hover:bg-accent/50">
                            <span className="truncate">{category}</span>
                        </AccordionTrigger>
                        <AccordionContent className="pl-2 pt-1">
                            <SidebarMenu>
                                {decksByCategory[category].map((deck) => (
                                    <SidebarMenuItem key={deck.id}>
                                        <Link href={`/decks/${deck.id}`} className="relative group flex w-full">
                                            <SidebarMenuButton
                                                isActive={pathname === `/decks/${deck.id}`}
                                                className="w-full justify-start pr-8"
                                            >
                                                <BookCopy className="mr-2 h-4 w-4" />
                                                <span className="truncate">{deck.name}</span>
                                            </SidebarMenuButton>
                                            <AlertDialog>
                                                <AlertDialogTrigger asChild>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 opacity-0 group-hover:opacity-100"
                                                        onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
                                                    >
                                                        <Trash2 className="h-4 w-4 text-destructive" />
                                                    </Button>
                                                </AlertDialogTrigger>
                                                <AlertDialogContent>
                                                    <AlertDialogHeader>
                                                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                                        <AlertDialogDescription>
                                                            This will permanently delete the deck "{deck.name}". This action cannot be undone.
                                                        </AlertDialogDescription>
                                                    </AlertDialogHeader>
                                                    <AlertDialogFooter>
                                                        <AlertDialogCancel onClick={(e) => {e.stopPropagation()}}>Cancel</AlertDialogCancel>
                                                        <AlertDialogAction onClick={(e) => handleDelete(e, deck.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                                                            Delete
                                                        </AlertDialogAction>
                                                    </AlertDialogFooter>
                                                </AlertDialogContent>
                                            </AlertDialog>
                                        </Link>
                                    </SidebarMenuItem>
                                ))}
                            </SidebarMenu>
                        </AccordionContent>
                    </AccordionItem>
                ))}
            </Accordion>
        ) : (
            <div className="px-4 text-sm text-muted-foreground">
                No decks saved yet.
            </div>
        )}
      </SidebarContent>
      <SidebarFooter>
        {/* Can be used for settings or user profile later */}
      </SidebarFooter>
    </Sidebar>
  );
}
