// Codenames Arabic Game Engine - منطق لعبة كود نيمز عربي
// Word association game with Arabic words

import { BaseGameEngine } from '@arabic-games/game-engine';
import { GameMove } from '@arabic-games/shared';

export type Team = 'red' | 'blue';
export type PlayerRole = 'SPYMASTER' | 'GUESSER' | 'Bystander';

export interface Card {
  word: string;
  team: Team | 'neutral' | 'assassin';
  revealed: boolean;
}

export interface Hint {
  word: string;
  count: number;
  turnsLeft: number;
}

export interface CodenamesState {
  board: Card[];
  teams: {
    red: { score: number };
    blue: { score: number };
  };
  currentTurn: Team;
  roles: Record<string, PlayerRole>;
  hint: Hint | null;
  revealedWords: Set<string>;
  status: 'WAITING' | 'PLAYING' | 'FINISHED';
  winner?: Team;
}

// قائمة كلمات عربية للاستخدام في اللعبة
const ARABIC_WORDS = [
  'قمر', 'بحر', 'جبل', 'نهر', 'صحراء', 'مدينة', 'قرية', 'مدرسة',
  'كتاب', 'قلم', 'ورقة', 'حاسوب', 'هاتف', 'سيارة', 'طائرة', 'قطار',
  'تفاح', 'موز', 'برتقال', 'عنب', 'فراولة', 'بطيخ', 'ليمون', 'تمر',
  'أسد', 'نمر', 'فيل', 'زرافة', 'قرد', 'حصان', 'جمل', 'غزال',
  'شمس', 'نجمة', 'سماء', 'غيمة', 'مطر', 'ثلج', 'رياح', 'عاصفة',
  'أحمر', 'أزرق', 'أخضر', 'أصفر', 'أبيض', 'أسود', 'برتقالي', 'بني',
  'طبيب', 'مهندس', 'معلم', 'شرطي', 'جندي', 'طيار', 'بحار', 'فلاح',
  'كورة', 'سلة', 'مضرب', 'هدف', 'ملعب', 'حكم', 'لاعب', 'فريق',
];

export class CodenamesEngine extends BaseGameEngine {
  private codenamesState: CodenamesState;

  constructor(session: any) {
    super(session);
    this.codenamesState = this.initializeState();
    this.state = this.codenamesState;
  }

  private initializeState(): CodenamesState {
    const board = this.generateBoard();
    
    return {
      board,
      teams: { red: { score: 0 }, blue: { score: 0 } },
      currentTurn: 'red',
      roles: {},
      hint: null,
      revealedWords: new Set(),
      status: 'WAITING',
    };
  }

  private generateBoard(): Card[] {
    // Shuffle and select 25 words
    const shuffled = [...ARABIC_WORDS].sort(() => Math.random() - 0.5).slice(0, 25);
    
    // Assign teams: 9 red, 8 blue, 7 neutral, 1 assassin
    const assignment = [
      'red', 'red', 'red', 'red', 'red', 'red', 'red', 'red', 'red',
      'blue', 'blue', 'blue', 'blue', 'blue', 'blue', 'blue', 'blue',
      'neutral', 'neutral', 'neutral', 'neutral', 'neutral', 'neutral', 'neutral',
      'assassin',
    ].sort(() => Math.random() - 0.5);

    return shuffled.map((word, index) => ({
      word,
      team: assignment[index] as Team | 'neutral' | 'assassin',
      revealed: false,
    }));
  }

  startGame(): void {
    if (Object.keys(this.codenamesState.roles).length < 4) {
      throw new Error('Need at least 4 players to start');
    }
    
    this.codenamesState.status = 'PLAYING';
    this.updateState(this.codenamesState);
  }

  endGame(winnerId?: string): void {
    const winner = winnerId as Team || (this.codenamesState.currentTurn === 'red' ? 'blue' : 'red');
    this.codenamesState.winner = winner;
    this.codenamesState.status = 'FINISHED';
    this.updateState(this.codenamesState);
  }

  makeMove(playerId: string, action: string, payload: any): GameMove {
    if (!this.validateMove(playerId, action, payload)) {
      throw new Error('Invalid move');
    }

    let movePayload: any = {};

    switch (action) {
      case 'JOIN':
        movePayload = this.joinPlayer(playerId, payload.role);
        break;
      case 'GIVE_HINT':
        movePayload = this.giveHint(playerId, payload.hintWord, payload.count);
        break;
      case 'GUESS_WORD':
        movePayload = this.guessWord(playerId, payload.wordIndex);
        break;
      default:
        throw new Error(`Unknown action: ${action}`);
    }

    const move: GameMove = {
      id: `${Date.now()}-${playerId}`,
      sessionId: this.session.id,
      playerId,
      action,
      payload: movePayload,
      timestamp: new Date(),
    };

    this.updateState(this.codenamesState);
    return move;
  }

  validateMove(playerId: string, action: string, payload: any): boolean {
    switch (action) {
      case 'JOIN':
        return this.codenamesState.status === 'WAITING' || 
               this.codenamesState.status === 'PLAYING';
      
      case 'GIVE_HINT':
        return this.codenamesState.status === 'PLAYING' &&
               this.isSpymasterForCurrentTeam(playerId);
      
      case 'GUESS_WORD':
        return this.codenamesState.status === 'PLAYING' &&
               this.codenamesState.hint !== null &&
               !this.codenamesState.board[payload.wordIndex].revealed;
      
      default:
        return false;
    }
  }

  private joinPlayer(playerId: string, role: PlayerRole): any {
    this.codenamesState.roles[playerId] = role;
    
    const playerCount = Object.keys(this.codenamesState.roles).length;
    if (playerCount >= 4 && this.codenamesState.status === 'WAITING') {
      this.startGame();
    }

    return { success: true, role, playerCount };
  }

  private isSpymasterForCurrentTeam(playerId: string): boolean {
    const role = this.codenamesState.roles[playerId];
    if (role !== 'SPYMASTER') return false;

    // Check if player is on the current team
    const participantIndex = this.session.participants.findIndex(
      p => p.userId === playerId
    );
    
    const currentTeam = this.codenamesState.currentTurn;
    const isRedTeam = participantIndex % 2 === 0;
    
    return (currentTeam === 'red' && isRedTeam) || 
           (currentTeam === 'blue' && !isRedTeam);
  }

  private giveHint(playerId: string, hintWord: string, count: number): any {
    if (!this.isSpymasterForCurrentTeam(playerId)) {
      return { success: false, reason: 'Not allowed to give hint' };
    }

    this.codenamesState.hint = {
      word: hintWord,
      count,
      turnsLeft: count + 1, // Extra turn for assassin avoidance
    };

    return {
      success: true,
      hint: { word: hintWord, count },
      team: this.codenamesState.currentTurn,
    };
  }

  private guessWord(playerId: string, wordIndex: number): any {
    if (!this.codenamesState.hint) {
      return { success: false, reason: 'No hint given yet' };
    }

    const card = this.codenamesState.board[wordIndex];
    if (card.revealed) {
      return { success: false, reason: 'Card already revealed' };
    }

    card.revealed = true;
    this.codenamesState.revealedWords.add(card.word);

    let turnContinues = false;
    let message = '';

    if (card.team === this.codenamesState.currentTurn) {
      this.codenamesState.teams[this.codenamesState.currentTurn].score++;
      turnContinues = true;
      message = 'إجابة صحيحة!';

      // Check for win condition (9 words for red, 8 for blue)
      const targetScore = this.codenamesState.currentTurn === 'red' ? 9 : 8;
      if (this.codenamesState.teams[this.codenamesState.currentTurn].score === targetScore) {
        this.endGame(this.codenamesState.currentTurn);
        return {
          success: true,
          cardRevealed: card,
          message: `فاز الفريق ${this.codenamesState.currentTurn === 'red' ? 'الأحمر' : 'الأزرق'}!`,
          gameOver: true,
          winner: this.codenamesState.currentTurn,
        };
      }
    } else if (card.team === 'assassin') {
      message = 'كارثة! لقد اخترت القاتل.';
      const winningTeam = this.codenamesState.currentTurn === 'red' ? 'blue' : 'red';
      this.endGame(winningTeam);
      return {
        success: true,
        cardRevealed: card,
        message,
        gameOver: true,
        winner: winningTeam,
      };
    } else {
      message = 'إجابة خاطئة. انتهى دورك.';
      turnContinues = false;
    }

    if (!turnContinues) {
      this.codenamesState.currentTurn = this.codenamesState.currentTurn === 'red' ? 'blue' : 'red';
      this.codenamesState.hint = null;
    } else {
      this.codenamesState.hint!.turnsLeft--;
      if (this.codenamesState.hint!.turnsLeft === 0) {
        this.codenamesState.currentTurn = this.codenamesState.currentTurn === 'red' ? 'blue' : 'red';
        this.codenamesState.hint = null;
      }
    }

    return {
      success: true,
      cardRevealed: card,
      message,
      nextTurn: this.codenamesState.currentTurn,
      scores: this.codenamesState.teams,
    };
  }

  getState(): any {
    // Return public state (hide unrevealed cards' teams)
    const publicBoard = this.codenamesState.board.map(card => ({
      word: card.word,
      revealed: card.revealed,
      team: card.revealed ? card.team : undefined,
    }));

    return {
      ...this.codenamesState,
      board: publicBoard,
      revealedWords: Array.from(this.codenamesState.revealedWords),
    };
  }
}
