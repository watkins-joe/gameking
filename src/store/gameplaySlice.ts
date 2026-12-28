import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import {
  BETTING_OPTIONS,
  DEFAULT_BETTING_INDEX,
  GAME_STATES,
  type BetAmount,
  type Denomination,
  type GameState,
} from "../config/gameConfig";
import {
  DEFAULT_GAME_ID,
  type HandRank,
  type SelectedGameId,
} from "../config/games";
import {
  INITIAL_HAND_STATE,
  type INITIAL_HAND_STATE_TYPE,
} from "../config/hands";
import type { PickPairsRound } from "../config/pickPairsConfig";

export const STARTING_BALANCE_CENTS = 100_000;
const DEFAULT_DENOMINATION: Denomination = "25c";

export interface HandResult {
  rank: HandRank;
  title: string;
  payoutCredits: number;
}

export interface GameplayState {
  selectedGameId: SelectedGameId;
  denomination: Denomination;
  currentBet: BetAmount;
  balanceCents: number;
  displayBalanceCents: number;
  winCredits: number;
  gameState: GameState;
  handState: INITIAL_HAND_STATE_TYPE;
  handResult: HandResult | null;
  pickPairsRound: PickPairsRound | null;
  shockwaveMaxBet: BetAmount | 0;
  shockwaveGamesRemaining: number;
  isShockwaveModeActive: boolean;
  isSuperShockwaveModeActive: boolean;
}

export function createInitialGameplayState(): GameplayState {
  return {
    selectedGameId: DEFAULT_GAME_ID,
    denomination: DEFAULT_DENOMINATION,
    currentBet: BETTING_OPTIONS[DEFAULT_BETTING_INDEX],
    balanceCents: STARTING_BALANCE_CENTS,
    displayBalanceCents: STARTING_BALANCE_CENTS,
    winCredits: 0,
    gameState: GAME_STATES.Game_Over,
    handState: INITIAL_HAND_STATE.map((card) => ({ ...card })),
    handResult: null,
    pickPairsRound: null,
    shockwaveMaxBet: 0,
    shockwaveGamesRemaining: 0,
    isShockwaveModeActive: false, // TODO: DEBUG
    isSuperShockwaveModeActive: false,
  };
}

const gameplaySlice = createSlice({
  name: "gameplay",
  initialState: createInitialGameplayState(),
  reducers: {
    setSelectedGameId(state, action: PayloadAction<SelectedGameId>) {
      state.selectedGameId = action.payload;
    },
    setDenomination(state, action: PayloadAction<Denomination>) {
      state.denomination = action.payload;
    },
    setCurrentBet(state, action: PayloadAction<BetAmount>) {
      state.currentBet = action.payload;
    },
    setBalanceCents(state, action: PayloadAction<number>) {
      state.balanceCents = action.payload;
    },
    adjustBalanceCents(state, action: PayloadAction<number>) {
      state.balanceCents += action.payload;
    },
    setDisplayBalanceCents(state, action: PayloadAction<number>) {
      state.displayBalanceCents = action.payload;
    },
    setWinCredits(state, action: PayloadAction<number>) {
      state.winCredits = action.payload;
    },
    setGameState(state, action: PayloadAction<GameState>) {
      state.gameState = action.payload;
    },
    setHandState(state, action: PayloadAction<INITIAL_HAND_STATE_TYPE>) {
      state.handState = action.payload;
    },
    setHandResult(state, action: PayloadAction<HandResult | null>) {
      state.handResult = action.payload;
    },
    setPickPairsRound(state, action: PayloadAction<PickPairsRound | null>) {
      state.pickPairsRound = action.payload;
    },
    setShockwaveGamesRemaining(state, action: PayloadAction<number>) {
      state.shockwaveGamesRemaining = action.payload;
    },
    setShockwaveMaxBet(state, action: PayloadAction<BetAmount | 0>) {
      state.shockwaveMaxBet = action.payload;
    },
    setIsShockwaveModeActive(state, action: PayloadAction<boolean>) {
      state.isShockwaveModeActive = action.payload;
    },
    setIsSuperShockwaveModeActive(state, action: PayloadAction<boolean>) {
      state.isSuperShockwaveModeActive = action.payload;
    },
    toggleCardHold(state, action: PayloadAction<number>) {
      const card = state.handState[action.payload];
      if (!card || card.cardId === null) return;
      card.isHeld = !card.isHeld;
    },
    revealCard(
      state,
      action: PayloadAction<{
        position: number;
        card: INITIAL_HAND_STATE_TYPE[number];
      }>,
    ) {
      state.handState[action.payload.position] = action.payload.card;
    },
  },
});

export const {
  adjustBalanceCents,
  revealCard,
  setBalanceCents,
  setCurrentBet,
  setDenomination,
  setDisplayBalanceCents,
  setGameState,
  setHandResult,
  setHandState,
  setPickPairsRound,
  setSelectedGameId,
  setWinCredits,
  toggleCardHold,
  setShockwaveMaxBet,
  setShockwaveGamesRemaining,
  setIsShockwaveModeActive,
  setIsSuperShockwaveModeActive, // TODO: Implement later.
} = gameplaySlice.actions;

export default gameplaySlice.reducer;
