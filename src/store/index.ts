import { configureStore } from "@reduxjs/toolkit";
import type { Denomination } from "../config/gameConfig";
import {
  DEFAULT_GAME_ID,
  type SelectedGameId,
} from "../config/games";
import {
  loadBalanceCents,
  loadDenomination,
  loadSelectedGame,
} from "../utils/balanceStorage";
import {
  createInitialGameplayState,
  STARTING_BALANCE_CENTS,
  type GameplayState,
} from "./gameplaySlice";
import gameplayReducer from "./gameplaySlice";

const DEFAULT_DENOMINATION: Denomination = "25c";

function getInitialBalanceCents(): number {
  try {
    return loadBalanceCents(window.localStorage, STARTING_BALANCE_CENTS);
  } catch (error) {
    console.error("Unable to load the saved bank balance.", error);
    return STARTING_BALANCE_CENTS;
  }
}

function getInitialDenomination(): Denomination {
  try {
    return loadDenomination(window.localStorage, DEFAULT_DENOMINATION);
  } catch (error) {
    console.error("Unable to load the saved denomination.", error);
    return DEFAULT_DENOMINATION;
  }
}

function getInitialGame(): SelectedGameId {
  try {
    return loadSelectedGame(window.localStorage, DEFAULT_GAME_ID);
  } catch (error) {
    console.error("Unable to load the saved game.", error);
    return DEFAULT_GAME_ID;
  }
}

const initialBalanceCents = getInitialBalanceCents();
const initialGameplayState: GameplayState = {
  ...createInitialGameplayState(),
  balanceCents: initialBalanceCents,
  displayBalanceCents: initialBalanceCents,
  denomination: getInitialDenomination(),
  selectedGameId: getInitialGame(),
};

export const store = configureStore({
  reducer: { gameplay: gameplayReducer },
  preloadedState: { gameplay: initialGameplayState },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
