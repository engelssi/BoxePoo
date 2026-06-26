export type MatchState =
  | 'MENU'
  | 'INTRO'
  | 'ROUND_START'
  | 'FIGHTING'
  | 'KO_PLAYER'
  | 'KO_CPU'
  | 'REFEREE_COUNT'
  | 'VICTORY'
  | 'DEFEAT'
  | 'TUTORIAL';

export type DodgeDirection = 'NONE' | 'LEFT' | 'RIGHT';

export type PunchType = 'JAB' | 'CROSS' | 'HOOK';

export interface JVMLog {
  id: string;
  timestamp: string;
  type: 'CONSTRUCTOR' | 'INTERFACE' | 'OVERWRITE' | 'OVERLOAD' | 'ENCAPSULATION' | 'COMPOSITION' | 'ARRAY' | 'INFO';
  message: string;
  javaCode: string;
}

export interface FighterStats {
  nome: string;
  vida: number;
  maxVida: number;
  stamina: number;
  maxStamina: number;
  bloqueando: boolean;
  esquiva: DodgeDirection;
  luvasDano: number;
  score: number;
}

export interface OpponentState {
  nome: string;
  vida: number;
  maxVida: number;
  bloqueando: boolean;
  guardUp: boolean;
  actionState: 'IDLE' | 'PREPARING_PUNCH' | 'PUNCHING' | 'RECOVERING' | 'HIT' | 'KNOCKED_DOWN';
  punchType: PunchType | null;
  targetPunchProgress: number; // 0 to 100
  xOffset: number; // 2D position for fluid moving
  dodgeCooldown: number;
  aiTimer: number;
  difficultyMultiplier: number;
}
