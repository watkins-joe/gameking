import { describe, expect, it } from "vitest";
import {
  BLACKJACK_GAME_ID,
  DEFAULT_GAME_ID,
} from "../config/games";
import {
  GAME_STATS_STORAGE_KEY,
  loadGameStats,
  recordGameHandStarted,
  recordGamePayout,
  recordGameWager,
} from "./gameStatsStorage";

function createStorage() {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
  };
}

describe("per-game statistics storage", () => {
  it("tracks rounds, additional wagers, and payouts independently per game", () => {
    const storage = createStorage();

    recordGameHandStarted(storage, BLACKJACK_GAME_ID, 250);
    recordGameWager(storage, BLACKJACK_GAME_ID, 250);
    recordGamePayout(storage, BLACKJACK_GAME_ID, 750);
    recordGameHandStarted(storage, DEFAULT_GAME_ID, 100);

    expect(loadGameStats(storage)).toEqual({
      [BLACKJACK_GAME_ID]: {
        handsPlayed: 1,
        wageredCents: 500,
        paidOutCents: 750,
      },
      [DEFAULT_GAME_ID]: {
        handsPlayed: 1,
        wageredCents: 100,
        paidOutCents: 0,
      },
    });
    expect(storage.getItem(GAME_STATS_STORAGE_KEY)).not.toBeNull();
  });
});
