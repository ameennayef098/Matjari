import React from 'react';
import { Users, Trophy } from 'lucide-react';
import { GameCatalog, DIFFICULTY_COLORS, CATEGORY_ICONS } from '@arabic-games/shared';
import { Card } from './Card';

interface GameCardProps {
  game: GameCatalog;
  onClick?: () => void;
}

export function GameCard({ game, onClick }: GameCardProps) {
  return (
    <Card hover className="group" >
      <div 
        className="relative h-40 bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center cursor-pointer"
        onClick={onClick}
      >
        <span className="text-6xl">{CATEGORY_ICONS[game.category]}</span>
        {game.isPopular && (
          <div className="absolute top-2 left-2 bg-yellow-500 text-white px-2 py-1 rounded-full text-xs font-bold flex items-center gap-1">
            <Trophy size={12} />
            شعبي
          </div>
        )}
      </div>
      <div className="p-4">
        <h3 className="font-bold text-lg mb-2">{game.nameAr}</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-3 line-clamp-2">
          {game.descriptionAr}
        </p>
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
            <Users size={16} />
            <span>{game.minPlayers}-{game.maxPlayers}</span>
          </div>
          <div className={`px-2 py-1 rounded-full text-xs text-white ${DIFFICULTY_COLORS[game.difficulty]}`}>
            {game.difficulty === 'easy' && 'سهل'}
            {game.difficulty === 'medium' && 'متوسط'}
            {game.difficulty === 'hard' && 'صعب'}
            {game.difficulty === 'expert' && 'خبير'}
          </div>
        </div>
      </div>
    </Card>
  );
}
