"use client";

import { Button } from '@/components/ui/button';

interface StyleSelectorProps {
  value: string;
  onChange: (value: string) => void;
}

const styles = [
  {
    id: 'default',
    name: 'Default',
    image: '/imgs/default.webp',
  },
  {
    id: 'japanese-anime',
    name: 'Anime',
    image: '/imgs/anime.webp',
  },
  {
    id: 'action-figure',
    name: 'Figure',
    image: '/imgs/figure.webp',
  },
  {
    id: 'pixel-art',
    name: 'Pixel',
    image: '/imgs/pixel.webp',
  },
  {
    id: 'hand-drawn-outline',
    name: 'Sketch',
    image: '/imgs/sketch.webp',
  },
  {
    id: 'minecraft',
    name: 'Cube',
    image: '/imgs/cube.webp',
  },
  {
    id: 'lego-style',
    name: 'Brick',
    image: '/imgs/brick.webp',
  },
  {
    id: 'handmade-3d',
    name: '3D Clay',
    image: '/imgs/3dclay.webp',
  },
];

export function StyleSelector({ value, onChange }: StyleSelectorProps) {
  return (
    <div className="grid grid-cols-4 gap-2">
      {styles.map((style) => {
        const isSelected = value === style.id;
        return (
          <Button
            key={style.id}
            variant="ghost"
            onClick={() => onChange(style.id)}
            className={`flex flex-col items-center gap-1.5 p-2 h-auto transition-all duration-200 ${
              isSelected 
                ? 'bg-primary/10 border-2 border-primary text-primary' 
                : 'border-2 border-muted hover:border-muted-foreground/50 hover:bg-muted/50'
            }`}
          >
            {/* Style preview image - smaller and more compact */}
            <div className="w-10 h-10 rounded-md overflow-hidden border border-muted-foreground/20">
              <img
                src={style.image}
                alt={style.name}
                className="w-full h-full object-cover transition-transform duration-200 hover:scale-105"
              />
            </div>
            
            {/* Style name - smaller text */}
            <span className={`text-xs font-medium transition-colors ${
              isSelected ? 'text-primary' : 'text-muted-foreground'
            }`}>
              {style.name}
            </span>
          </Button>
        );
      })}
    </div>
  );
} 