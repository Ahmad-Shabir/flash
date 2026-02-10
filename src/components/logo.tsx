import { BrainCircuit } from 'lucide-react';

export default function Logo() {
  return (
    <div className="flex items-center gap-2 font-bold text-lg text-primary">
      <BrainCircuit className="h-6 w-6" />
      <span className="font-headline">FlashForge</span>
    </div>
  );
}
