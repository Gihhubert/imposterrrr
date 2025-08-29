

export enum GameState {
    Home,
    Lobby,
    Setup,
    Generating,
    Reveal,
    Discussion,
    Voting,
    ContrarianVoting,
    Result,
}

export interface Lobby {
    id: string;
    hostId: string;
    players: Player[];
    gameState: GameState;
    createdAt: any; // Can be Firestore's Timestamp or ServerTimestamp
    gameData?: GameData;
}

export type Role = 'Innocent' | 'Imposter' | 'Jester' | 'Accomplice' | 'Blank' | 'Spy' | 'Gamemaster' | 'Spymaster' | 'Operative' | 'Conformist' | 'Contrarian';
export type GameMode = 'Classic' | 'ReverseImposter' | 'SecretMission';
export type GameType = 'imposter' | 'spyfall' | 'numberMaster' | 'codenames' | 'contrarian';

export interface Mission {
    de: string;
    en: string;
}

export interface Player {
    id: string; 
    name: string;
    isImposter: boolean; // For Imposter game, or is the Spy in Spyfall
    role: Role;
    word: string;
    secondaryWord?: string;
    hasSeenWord: boolean;
    accompliceTarget?: string;
    secretMessage?: string;
    isHost?: boolean;
    isEliminated?: boolean;
    spyTarget?: { name: string; role: Role };
    mission?: Mission;
    number?: number; // For Number Master game
    team?: 'red' | 'blue'; // For Codenames
    vote?: string; // For Contrarian game
}

export type TobiDecision = 'all_innocent' | 'all_imposters' | 'normal';
export type SpyDecision = 'use' | 'skip';
export type ForceImposterMode = 'normal' | 'all' | 'zero';

export interface CodenamesWord {
    text: string;
    type: 'red' | 'blue' | 'neutral' | 'assassin';
    isRevealed: boolean;
}

export interface GameData {
    // Common
    gameType: GameType;
    startingPlayerName: string;
    players: Player[];
    timerDuration: number;
    eliminatedPlayerId?: string | null;
    winner?: string;
    winners?: Player[];

    // Imposter Game specific
    category?: string;
    secretWordDE?: string;
    secretWordEN?: string;
    hintWordDE?: string;
    hintWordEN?: string;
    giveImposterHint?: boolean;
    rolesConfig?: { jester: boolean; accomplice: boolean; blank: boolean; spy: boolean; };
    gameMode?: GameMode;

    // Spyfall specific
    location?: string;

    // Number Master specific
    gamemasterId?: string;

    // Codenames specific
    codenamesWords?: CodenamesWord[];
    codenamesTurn?: 'red' | 'blue';
    codenamesGameState?: 'giving_clue' | 'guessing';
    codenamesClue?: { word: string; number: number };
    codenamesGuessesLeft?: number;
    codenamesRedScore?: number;
    codenamesBlueScore?: number;

    // Contrarian specific
    question?: string;
    options?: string[];
    votes?: { [option: string]: string[] }; // Key: option text, Value: array of player IDs who voted for it
}