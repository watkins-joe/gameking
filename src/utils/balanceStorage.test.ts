import { describe, expect, it } from "vitest";
import {
  BLACKJACK_GAME_ID,
  DEFAULT_GAME_ID,
} from "../config/games";
import {
  loadSelectedGame,
  saveSelectedGame,
} from "./balanceStorage";

function createStorage() {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
  };
}

describe("selected-game storage", () => {
  it("persists and restores Blackjack selection", () => {
    const storage = createStorage();

    saveSelectedGame(storage, BLACKJACK_GAME_ID);

    expect(loadSelectedGame(storage, DEFAULT_GAME_ID)).toBe(BLACKJACK_GAME_ID);
  });
});
