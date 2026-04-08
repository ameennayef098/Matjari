// Shared types and constants for Arabic Gaming Platform
// أنواع وثوابت مشتركة لمنصة الألعاب العربية

export type GameCategory = 'cards' | 'social' | 'words' | 'puzzle';

export type GameStatus = 'WAITING' | 'PLAYING' | 'FINISHED' | 'CANCELLED';

export type GameMode = 'RANKED' | 'CASUAL' | 'TOURNAMENT' | 'PRACTICE';

export interface User {
  id: string;
  username: string;
  email: string;
  avatarUrl?: string;
  xp: number;
  coins: number;
  level: number;
  createdAt: Date;
}

export interface GameCatalog {
  id: string;
  name: string;
  nameAr: string;
  description: string;
  descriptionAr: string;
  category: GameCategory;
  minPlayers: number;
  maxPlayers: number;
  difficulty: 'easy' | 'medium' | 'hard' | 'expert';
  imageUrl: string;
  isPopular: boolean;
}

export interface GameSession {
  id: string;
  gameCatalogId: string;
  creatorId: string;
  status: GameStatus;
  mode: GameMode;
  settings: GameSettings;
  participants: GameParticipant[];
  createdAt: Date;
  endedAt?: Date;
}

export interface GameParticipant {
  id: string;
  sessionId: string;
  userId: string;
  user?: User;
  teamId?: number;
  score: number;
  role?: string;
  isReady: boolean;
  joinedAt: Date;
}

export interface GameSettings {
  roomCode?: string;
  isPrivate: boolean;
  timePerMove?: number; // seconds
  maxPlayers?: number;
  customRules?: Record<string, any>;
}

export interface GameMove {
  id: string;
  sessionId: string;
  playerId: string;
  action: string;
  payload: any;
  timestamp: Date;
}

export const GAMES_CATALOG: GameCatalog[] = [
  {
    id: 'tarneeb',
    name: 'Tarneeb',
    nameAr: 'الطرنيب',
    description: 'Classic Arabic trick-taking card game for 4 players in 2 teams',
    descriptionAr: 'لعبة ورق عربية كلاسيكية لـ 4 لاعبين في فريقين',
    category: 'cards',
    minPlayers: 4,
    maxPlayers: 4,
    difficulty: 'medium',
    imageUrl: '/games/tarneeb.jpg',
    isPopular: true,
  },
  {
    id: 'baloot',
    name: 'Baloot',
    nameAr: 'البلوت',
    description: 'Popular Gulf card game with Sun and Hokm variants',
    descriptionAr: 'لعبة ورق خليجية شهيرة بنسختي صن وحكم',
    category: 'cards',
    minPlayers: 4,
    maxPlayers: 4,
    difficulty: 'hard',
    imageUrl: '/games/baloot.jpg',
    isPopular: true,
  },
  {
    id: 'mafia',
    name: 'Mafia',
    nameAr: 'مافيا',
    description: 'Social deduction game with multiple roles',
    descriptionAr: 'لعبة غموض اجتماعي بأدوار متعددة',
    category: 'social',
    minPlayers: 6,
    maxPlayers: 12,
    difficulty: 'medium',
    imageUrl: '/games/mafia.jpg',
    isPopular: true,
  },
  {
    id: 'codenames',
    name: 'Codenames',
    nameAr: 'كود نيمز',
    description: 'Word association game with Arabic words',
    descriptionAr: 'لعبة ارتباط كلمات بكلمات عربية',
    category: 'words',
    minPlayers: 4,
    maxPlayers: 8,
    difficulty: 'easy',
    imageUrl: '/games/codenames.jpg',
    isPopular: false,
  },
  {
    id: 'harf_aziz',
    name: 'Harf with Aziz',
    nameAr: 'حروف مع عزيز',
    description: 'Answer questions starting with a specific letter',
    descriptionAr: 'أجب على أسئلة تبدأ بحرف معين',
    category: 'words',
    minPlayers: 1,
    maxPlayers: 4,
    difficulty: 'easy',
    imageUrl: '/games/harf.jpg',
    isPopular: true,
  },
];

export const DIFFICULTY_COLORS = {
  easy: 'bg-green-500',
  medium: 'bg-yellow-500',
  hard: 'bg-orange-500',
  expert: 'bg-red-500',
};

export const CATEGORY_ICONS = {
  cards: '🃏',
  social: '🎭',
  words: '📝',
  puzzle: '🧩',
};
