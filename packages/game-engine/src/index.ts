// Game Engine - Core logic for managing game sessions
// محرك الألعاب - المنطق الأساسي لإدارة جلسات الألعاب

import { GameSession, GameParticipant, GameMove, GameStatus } from '@arabic-games/shared';

export interface IGameEngine {
  startGame(): void;
  endGame(winnerId?: string): void;
  makeMove(playerId: string, action: string, payload: any): GameMove;
  getState(): any;
  validateMove(playerId: string, action: string, payload: any): boolean;
}

export abstract class BaseGameEngine implements IGameEngine {
  protected session: GameSession;
  protected state: any;

  constructor(session: GameSession) {
    this.session = session;
    this.state = {};
  }

  abstract startGame(): void;
  abstract endGame(winnerId?: string): void;
  abstract makeMove(playerId: string, action: string, payload: any): GameMove;
  abstract getState(): any;
  abstract validateMove(playerId: string, action: string, payload: any): boolean;

  protected updateState(newState: Partial<any>): void {
    this.state = { ...this.state, ...newState };
  }

  protected getParticipant(playerId: string): GameParticipant | undefined {
    return this.session.participants.find(p => p.userId === playerId);
  }

  protected isPlayerTurn(playerId: string): boolean {
    // To be implemented by specific games
    return true;
  }
}

export class GameEngineFactory {
  private static engines: Map<string, new (session: GameSession) => IGameEngine> = new Map();

  static register(gameType: string, engineClass: new (session: GameSession) => IGameEngine): void {
    this.engines.set(gameType, engineClass);
  }

  static create(gameType: string, session: GameSession): IGameEngine | null {
    const EngineClass = this.engines.get(gameType);
    if (!EngineClass) {
      return null;
    }
    return new EngineClass(session);
  }

  static getRegisteredGames(): string[] {
    return Array.from(this.engines.keys());
  }
}

// مثال على كيفية استخدام المصنع
// Example of how to use the factory
/*
import { TarneebEngine } from '@arabic-games/tarneeb';

GameEngineFactory.register('tarneeb', TarneebEngine);
GameEngineFactory.register('mafia', MafiaEngine);
GameEngineFactory.register('codenames', CodenamesEngine);

const engine = GameEngineFactory.create('tarneeb', session);
*/
