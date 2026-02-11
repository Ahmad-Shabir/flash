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
import { PlusCircle, BookCopy, Trash2, Pencil } from 'lucide-react';
import { getAllDecks, deleteDeck, renameCategory, STORAGE_UPDATE_EVENT, saveDeck } from '@/lib/decks';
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
} from "@/components/ui/alert-dialog"
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useToast } from '@/hooks/use-toast';
import { CategoryInput } from './category-input';

export default function AppSidebar() {
  const [decks, setDecks] = useState<Deck[]>([]);
  const [deckToDelete, setDeckToDelete] = useState<Deck | null>(null);
  const [categoryToRename, setCategoryToRename] = useState<string | null>(null);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [deckToEdit, setDeckToEdit] = useState<Deck | null>(null);
  const [editedDeckName, setEditedDeckName] = useState('');
  const [editedDeckCategory, setEditedDeckCategory] = useState('');
  const pathname = usePathname();
  const router = useRouter();
  const { toast } = useToast();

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

  const handleDeleteClick = (e: React.MouseEvent, deck: Deck) => {
    e.preventDefault();
    e.stopPropagation();
    setDeckToDelete(deck);
  };

  const handleConfirmDelete = () => {
    if (!deckToDelete) return;

    deleteDeck(deckToDelete.id);

    if (pathname === `/decks/${deckToDelete.id}`) {
      router.push('/');
    }
    setDeckToDelete(null);
  };

  const handleRenameCategoryClick = (e: React.MouseEvent, category: string) => {
    e.preventDefault();
    e.stopPropagation();
    setCategoryToRename(category);
    setNewCategoryName(category === 'Uncategorized' ? '' : category);
  };

  const handleConfirmRename = () => {
    if (!categoryToRename) return;

    const allDecks = getAllDecks();
    const existingCategories = [...new Set(allDecks.map(d => d.category || 'Uncategorized'))];
    
    const finalNewName = newCategoryName.trim() || 'Uncategorized';

    if (existingCategories.some(c => c.toLowerCase() === finalNewName.toLowerCase() && c.toLowerCase() !== categoryToRename.toLowerCase())) {
        toast({
            variant: 'destructive',
            title: 'Category already exists',
            description: `A category named "${finalNewName}" already exists. Please choose a different name.`,
        });
        return;
    }

    renameCategory(categoryToRename, finalNewName);
    setCategoryToRename(null);
    setNewCategoryName('');
  };

  const handleEditClick = (e: React.MouseEvent, deck: Deck) => {
    e.preventDefault();
    e.stopPropagation();
    setDeckToEdit(deck);
    setEditedDeckName(deck.name);
    setEditedDeckCategory(deck.category || '');
  };

  const handleConfirmEdit = () => {
    if (!deckToEdit || !editedDeckName.trim()) return;

    saveDeck({
      ...deckToEdit,
      name: editedDeckName.trim(),
      category: editedDeckCategory.trim() || 'Uncategorized',
    });

    setDeckToEdit(null);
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
    <>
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
                          <AccordionTrigger className="group relative w-full px-2 py-2 text-left text-sm font-semibold text-muted-foreground hover:no-underline rounded-md hover:bg-accent/50">
                              <span className="truncate pr-8">{category}</span>
                              <Button
                                  asChild
                                  variant="ghost"
                                  size="icon"
                                  className="absolute right-8 top-1/2 -translate-y-1/2 h-7 w-7 opacity-0 group-hover:opacity-100"
                                  onClick={(e) => handleRenameCategoryClick(e, category)}
                                  aria-label={`Rename category ${category}`}
                              >
                                  <span><Pencil className="h-4 w-4" /></span>
                              </Button>
                          </AccordionTrigger>
                          <AccordionContent className="pl-2 pt-1">
                              <SidebarMenu>
                                  {decksByCategory[category].map((deck) => (
                                      <SidebarMenuItem key={deck.id}>
                                          <Link href={`/decks/${deck.id}`} className="relative group flex w-full">
                                              <SidebarMenuButton
                                                  isActive={pathname === `/decks/${deck.id}`}
                                                  className="w-full justify-start pr-16"
                                              >
                                                  <BookCopy className="mr-2 h-4 w-4" />
                                                  <span className="truncate">{deck.name}</span>
                                              </SidebarMenuButton>
                                              <Button
                                                  variant="ghost"
                                                  size="icon"
                                                  className="absolute right-8 top-1/2 -translate-y-1/2 h-7 w-7 opacity-0 group-hover:opacity-100"
                                                  onClick={(e) => handleEditClick(e, deck)}
                                                  aria-label={`Edit deck ${deck.name}`}
                                              >
                                                  <Pencil className="h-4 w-4" />
                                              </Button>
                                              <Button
                                                  variant="ghost"
                                                  size="icon"
                                                  className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 opacity-0 group-hover:opacity-100"
                                                  onClick={(e) => handleDeleteClick(e, deck)}
                                                  aria-label={`Delete deck ${deck.name}`}
                                              >
                                                  <Trash2 className="h-4 w-4 text-destructive" />
                                              </Button>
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

      <AlertDialog open={!!deckToEdit} onOpenChange={(isOpen) => !isOpen && setDeckToEdit(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Edit Deck</AlertDialogTitle>
            <AlertDialogDescription>
              Update the name and category for "{deckToEdit?.name}".
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="deck-name-edit">Deck Name</Label>
              <Input
                id="deck-name-edit"
                value={editedDeckName}
                onChange={(e) => setEditedDeckName(e.target.value)}
                placeholder="e.g., Spanish Vocabulary"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleConfirmEdit();
                  }
                }}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="deck-category-edit">Category</Label>
              <CategoryInput
                value={editedDeckCategory}
                onChange={setEditedDeckCategory}
                placeholder="e.g., Languages (or blank for Uncategorized)"
              />
            </div>
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmEdit} disabled={!editedDeckName.trim()}>
              Save
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={!!deckToDelete} onOpenChange={(isOpen) => !isOpen && setDeckToDelete(null)}>
        <AlertDialogContent>
            <AlertDialogHeader>
                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                <AlertDialogDescription>
                    This will permanently delete the deck "{deckToDelete?.name}". This action cannot be undone.
                </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleConfirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                    Delete
                </AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={!!categoryToRename} onOpenChange={(isOpen) => !isOpen && setCategoryToRename(null)}>
        <AlertDialogContent>
            <AlertDialogHeader>
                <AlertDialogTitle>Rename Category</AlertDialogTitle>
                <AlertDialogDescription>
                    Enter a new name for the category "{categoryToRename}". Leaving it blank will move decks to "Uncategorized".
                </AlertDialogDescription>
            </AlertDialogHeader>
            <Input
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder="New category name"
                onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                        e.preventDefault();
                        handleConfirmRename();
                    }
                }}
            />
            <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleConfirmRename}>
                    Rename
                </AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
