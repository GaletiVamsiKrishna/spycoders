import { BookOpen, Car, Dumbbell, HeartPulse, LayoutGrid, Shirt, Smartphone, Sofa, Sparkles, ToyBrick } from 'lucide-react';

// The catalogue stores icon NAMES (data); this map turns them into components.
const ICONS = { Smartphone, Shirt, Sofa, Sparkles, Dumbbell, ToyBrick, Car, BookOpen, HeartPulse };

export function CategoryIcon({ name, className = 'size-4' }) {
  const Icon = ICONS[name] ?? LayoutGrid;
  return <Icon className={className} aria-hidden="true" />;
}
