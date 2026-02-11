'use client';

import * as React from 'react';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverAnchor } from '@/components/ui/popover';
import { Command, CommandList, CommandEmpty, CommandGroup, CommandItem } from '@/components/ui/command';
import { getAllDecks, STORAGE_UPDATE_EVENT } from '@/lib/decks';

interface CategoryInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export function CategoryInput({ value, onChange, placeholder, className }: CategoryInputProps) {
  const [open, setOpen] = React.useState(false);
  const [categories, setCategories] = React.useState<string[]>([]);

  const updateCategories = () => {
    const decks = getAllDecks();
    const existingCategories = [...new Set(decks.map((deck) => deck.category).filter((c): c is string => !!c).filter(c => c !== 'Uncategorized'))];
    setCategories(existingCategories);
  };
  
  React.useEffect(() => {
    updateCategories();
    window.addEventListener(STORAGE_UPDATE_EVENT, updateCategories);
    return () => {
      window.removeEventListener(STORAGE_UPDATE_EVENT, updateCategories);
    };
  }, []);

  const filteredCategories = value ? categories.filter(category => category.toLowerCase().includes(value.toLowerCase()) && category.toLowerCase() !== value.toLowerCase()) : categories;

  return (
    <Popover open={open && filteredCategories.length > 0} onOpenChange={setOpen}>
      <PopoverAnchor asChild>
        <Input
          type="text"
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            if (!open) {
              setOpen(true);
            }
          }}
          onFocus={() => setOpen(true)}
          placeholder={placeholder}
          className={className}
          autoComplete="off"
        />
      </PopoverAnchor>
      <PopoverContent 
        className="w-[--radix-popover-trigger-width] p-0" 
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        <Command onMouseDown={(e) => {
          // This prevents the input from losing focus when the user clicks on a command item.
          // It's the key to making the dropdown selectable with a mouse.
          e.preventDefault();
        }}>
          <CommandList>
            <CommandEmpty>No matching categories.</CommandEmpty>
            <CommandGroup>
              {filteredCategories.map((category) => (
                <CommandItem
                  key={category}
                  value={category}
                  onSelect={(currentValue) => {
                    onChange(currentValue);
                    setOpen(false);
                  }}
                >
                  {category}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
