'use client';

import type { Deck } from './types';

const DECKS_STORAGE_KEY = 'flashforge-decks';
export const STORAGE_UPDATE_EVENT = 'flashforge-storage-update';

const getDecksFromStorage = (): Deck[] => {
  if (typeof window === 'undefined') {
    return [];
  }
  const decksJson = localStorage.getItem(DECKS_STORAGE_KEY);
  return decksJson ? JSON.parse(decksJson) : [];
};

export const getAllDecks = (): Deck[] => {
  return getDecksFromStorage();
};

export const getDeckById = (id: string): Deck | undefined => {
  const decks = getDecksFromStorage();
  return decks.find((deck) => deck.id === id);
};

export const saveDeck = (deck: Deck): void => {
  const decks = getDecksFromStorage();
  const existingIndex = decks.findIndex((d) => d.id === deck.id);

  if (existingIndex > -1) {
    decks[existingIndex] = deck;
  } else {
    decks.push(deck);
  }

  localStorage.setItem(DECKS_STORAGE_KEY, JSON.stringify(decks));
  window.dispatchEvent(new Event(STORAGE_UPDATE_EVENT));
};

export const deleteDeck = (id: string): void => {
  let decks = getDecksFromStorage();
  decks = decks.filter((deck) => deck.id !== id);
  localStorage.setItem(DECKS_STORAGE_KEY, JSON.stringify(decks));
  window.dispatchEvent(new Event(STORAGE_UPDATE_EVENT));
};

export const renameCategory = (oldCategory: string, newCategory: string): void => {
  const finalNewCategory = newCategory.trim() || 'Uncategorized';
  if (oldCategory === finalNewCategory) return;

  const decks = getDecksFromStorage();
  const updatedDecks = decks.map((deck) => {
    if ((deck.category || 'Uncategorized') === oldCategory) {
      return { ...deck, category: finalNewCategory };
    }
    return deck;
  });

  localStorage.setItem(DECKS_STORAGE_KEY, JSON.stringify(updatedDecks));
  window.dispatchEvent(new Event(STORAGE_UPDATE_EVENT));
};
