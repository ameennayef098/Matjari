// Tarneeb Game Engine - منطق لعبة الطرنيب
// Classic Arabic trick-taking card game for 4 players in 2 teams

import { BaseGameEngine } from '@arabic-games/game-engine';
import { GameMove } from '@arabic-games/shared';

export type Suit = 'S' | 'H' | 'D' | 'C'; // Spades, Hearts, Diamonds, Clubs
export type Rank = '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K' | 'A';

export interface Card {
  suit: Suit;
  rank: Rank;
  value: number;
}

export interface Trick {
  cards: { playerId: string; card: Card }[];
  leadSuit?: Suit;
  winnerId?: string;
}

export interface TarneebState {
  deck: Card[];
  hands: Record<string, Card[]>;
  trumpSuit: Suit | null;
  currentTrick: Trick;
  scores: { team1: number; team2: number };
  bidWinner: string | null;
  bidValue: number;
  currentTurn: string;
  phase: 'BIDDING' | 'DECLARE_TRUMP' | 'PLAYING' | 'FINISHED';
}

export class TarneebEngine extends BaseGameEngine {
  private tarneebState: TarneebState;

  constructor(session: any) {
    super(session);
    this.tarneebState = this.initializeState();
    this.state = this.tarneebState;
  }

  private initializeState(): TarneebState {
    const deck = this.createDeck();
    this.shuffleDeck(deck);
    
    return {
      deck,
      hands: {},
      trumpSuit: null,
      currentTrick: { cards: [] },
      scores: { team1: 0, team2: 0 },
      bidWinner: null,
      bidValue: 0,
      currentTurn: '0',
      phase: 'BIDDING',
    };
  }

  private createDeck(): Card[] {
    const suits: Suit[] = ['S', 'H', 'D', 'C'];
    const ranks: Rank[] = ['7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
    const deck: Card[] = [];

    for (const suit of suits) {
      for (const rank of ranks) {
        deck.push({
          suit,
          rank,
          value: this.getCardValue(rank),
        });
      }
    }

    return deck;
  }

  private getCardValue(rank: Rank): number {
    const values: Record<Rank, number> = {
      '7': 0,
      '8': 0,
      '9': 0,
      '10': 10,
      'J': 2,
      'Q': 3,
      'K': 4,
      'A': 11,
    };
    return values[rank];
  }

  private shuffleDeck(deck: Card[]): void {
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
  }

  startGame(): void {
    this.dealCards();
    this.tarneebState.phase = 'BIDDING';
    this.updateState(this.tarneebState);
  }

  private dealCards(): void {
    const participantIds = this.session.participants.map(p => p.userId);
    
    // Initialize empty hands
    for (const playerId of participantIds) {
      this.tarneebState.hands[playerId] = [];
    }

    // Deal 7 cards to each player
    for (let i = 0; i < 7; i++) {
      for (let p = 0; p < 4; p++) {
        const card = this.tarneebState.deck.pop();
        if (card) {
          const playerId = participantIds[p];
          this.tarneebState.hands[playerId].push(card);
        }
      }
    }
  }

  endGame(winnerId?: string): void {
    this.tarneebState.phase = 'FINISHED';
    this.updateState(this.tarneebState);
  }

  makeMove(playerId: string, action: string, payload: any): GameMove {
    if (!this.validateMove(playerId, action, payload)) {
      throw new Error('Invalid move');
    }

    let movePayload: any = {};

    switch (action) {
      case 'BID':
        movePayload = this.placeBid(playerId, payload.value);
        break;
      case 'DECLARE_TRUMP':
        movePayload = this.declareTrump(playerId, payload.suit);
        break;
      case 'PLAY_CARD':
        movePayload = this.playCard(playerId, payload.cardIndex);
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

    this.updateState(this.tarneebState);
    return move;
  }

  validateMove(playerId: string, action: string, payload: any): boolean {
    if (playerId !== this.tarneebState.currentTurn) {
      return false;
    }

    switch (action) {
      case 'BID':
        return payload.value > this.tarneebState.bidValue && payload.value >= 7;
      
      case 'DECLARE_TRUMP':
        return playerId === this.tarneebState.bidWinner && 
               this.tarneebState.phase === 'DECLARE_TRUMP';
      
      case 'PLAY_CARD':
        return this.validateCardPlay(playerId, payload.cardIndex);
      
      default:
        return false;
    }
  }

  private validateCardPlay(playerId: string, cardIndex: number): boolean {
    const hand = this.tarneebState.hands[playerId];
    if (!hand || cardIndex < 0 || cardIndex >= hand.length) {
      return false;
    }

    if (this.tarneebState.currentTrick.cards.length === 0) {
      return true; // Leading any card is valid
    }

    const leadSuit = this.tarneebState.currentTrick.leadSuit;
    const card = hand[cardIndex];

    // Must follow suit if possible
    const hasLeadSuit = hand.some(c => c.suit === leadSuit);
    if (hasLeadSuit && card.suit !== leadSuit) {
      return false;
    }

    return true;
  }

  private placeBid(playerId: string, value: number): any {
    if (value > this.tarneebState.bidValue) {
      this.tarneebState.bidValue = value;
      this.tarneebState.bidWinner = playerId;
      
      // Move to next player or to trump declaration
      const nextPlayer = (parseInt(playerId) + 1) % 4;
      this.tarneebState.currentTurn = nextPlayer.toString();
      
      // If all players passed, bid winner declares trump
      if (this.allPlayersPassed()) {
        this.tarneebState.phase = 'DECLARE_TRUMP';
        this.tarneebState.currentTurn = this.tarneebState.bidWinner!;
      }
      
      return { success: true, bidValue: value, bidder: playerId };
    }
    
    return { success: false, reason: 'Bid too low' };
  }

  private allPlayersPassed(): boolean {
    // Simplified logic - in real implementation track passes
    return true;
  }

  private declareTrump(playerId: string, suit: Suit): any {
    if (playerId !== this.tarneebState.bidWinner) {
      return { success: false, reason: 'Not the bid winner' };
    }

    this.tarneebState.trumpSuit = suit;
    this.tarneebState.phase = 'PLAYING';
    
    // Bid winner leads first card
    this.tarneebState.currentTurn = playerId;
    
    return { success: true, trumpSuit: suit };
  }

  private playCard(playerId: string, cardIndex: number): any {
    const hand = this.tarneebState.hands[playerId];
    const card = hand.splice(cardIndex, 1)[0];

    // Set lead suit if this is the first card in the trick
    if (this.tarneebState.currentTrick.cards.length === 0) {
      this.tarneebState.currentTrick.leadSuit = card.suit;
    }

    this.tarneebState.currentTrick.cards.push({ playerId, card });

    // If trick is complete, resolve it
    if (this.tarneebState.currentTrick.cards.length === 4) {
      const result = this.resolveTrick();
      this.tarneebState.currentTrick = { cards: [] };
      
      // Winner leads next trick
      this.tarneebState.currentTurn = result.winnerId;
      
      return { 
        success: true, 
        card, 
        trickComplete: true, 
        ...result 
      };
    }

    // Move to next player
    const nextPlayer = (parseInt(playerId) + 1) % 4;
    this.tarneebState.currentTurn = nextPlayer.toString();

    return { success: true, card, trickComplete: false };
  }

  private resolveTrick(): any {
    const trick = this.tarneebState.currentTrick;
    const leadSuit = trick.leadSuit!;
    const trumpSuit = this.tarneebState.trumpSuit;

    let winnerIndex = 0;
    let highestCard = trick.cards[0].card;

    for (let i = 1; i < trick.cards.length; i++) {
      const challenger = trick.cards[i].card;
      
      if (challenger.suit === trumpSuit) {
        if (highestCard.suit !== trumpSuit || challenger.value > highestCard.value) {
          highestCard = challenger;
          winnerIndex = i;
        }
      } else if (challenger.suit === leadSuit && highestCard.suit !== trumpSuit) {
        if (challenger.value > highestCard.value) {
          highestCard = challenger;
          winnerIndex = i;
        }
      }
    }

    const winnerId = trick.cards[winnerIndex].playerId;
    const points = this.calculateTrickPoints(trick.cards);
    
    const team = (parseInt(winnerId) % 2 === 0) ? 'team1' : 'team2';
    this.tarneebState.scores[team] += points;

    return {
      winnerId,
      points,
      scores: this.tarneebState.scores,
    };
  }

  private calculateTrickPoints(cards: { playerId: string; card: Card }[]): number {
    return cards.reduce((sum, item) => sum + item.card.value, 0);
  }

  getState(): any {
    return {
      ...this.tarneebState,
      // Don't expose other players' hands
      hands: {
        [this.session.participants[0]?.userId]: this.tarneebState.hands[this.session.participants[0]?.userId],
      },
    };
  }
}
