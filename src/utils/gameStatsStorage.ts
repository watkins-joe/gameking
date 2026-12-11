import {
  BLACKJACK_GAME_ID,
  GAMES,
  type SelectedGameId,
} from "../config/games";

export const GAME_STATS_STORAGE_KEY = "gameking.gameStats.v1";

export interface GameStats {
  handsPlayed: number;
  wageredCents: number;
  paidOutCents: number;
}

export type GameStatsByGame = Partial<Record<SelectedGameId, GameStats>>;

type GameStatsStorage = Pick<Storage, "getItem" | "setItem">;

export function loadGameStats(storage: GameStatsStorage): GameStatsByGame {
  const storedStats = storage.getItem(GAME_STATS_STORAGE_KEY);
  if (storedStats === null) return {};

  let parsedStats: unknown;
  try {
    parsedStats = JSON.parse(storedStats);
  } catch (error) {
    console.error("Stored game statistics are invalid JSON.", error);
    return {};
  }

  if (!isRecord(parsedStats)) {
    console.error("Stored game statistics must be an object.");
    return {};
  }

  const stats: GameStatsByGame = {};
  for (const [gameId, value] of Object.entries(parsedStats)) {
    if (!isSelectedGameId(gameId)) continue;
    if (!isValidGameStats(value)) {
      console.error(`Stored statistics for ${gameId} are invalid.`);
      continue;
    }
    stats[gameId] = value;
  }
  return stats;
}

export function recordGameHandStarted(
  storage: GameStatsStorage,
  gameId: SelectedGameId,
  wageredCents: number,
): void {
  updateGameStats(storage, gameId, {
    handsPlayed: 1,
    wageredCents,
    paidOutCents: 0,
  });
}

export function recordGameWager(
  storage: GameStatsStorage,
  gameId: SelectedGameId,
  wageredCents: number,
): void {
  updateGameStats(storage, gameId, {
    handsPlayed: 0,
    wageredCents,
    paidOutCents: 0,
  });
}

export function recordGamePayout(
  storage: GameStatsStorage,
  gameId: SelectedGameId,
  paidOutCents: number,
): void {
  updateGameStats(storage, gameId, {
    handsPlayed: 0,
    wageredCents: 0,
    paidOutCents,
  });
}

function updateGameStats(
  storage: GameStatsStorage,
  gameId: SelectedGameId,
  update: GameStats,
): void {
  if (!isValidGameStats(update)) {
    throw new RangeError("Game statistics updates must be non-negative integers.");
  }

  const stats = loadGameStats(storage);
  const current = stats[gameId] ?? {
    handsPlayed: 0,
    wageredCents: 0,
    paidOutCents: 0,
  };
  const next = {
    handsPlayed: current.handsPlayed + update.handsPlayed,
    wageredCents: current.wageredCents + update.wageredCents,
    paidOutCents: current.paidOutCents + update.paidOutCents,
  };
  if (!isValidGameStats(next)) {
    throw new RangeError("Game statistics exceeded the safe integer range.");
  }

  stats[gameId] = next;
  storage.setItem(GAME_STATS_STORAGE_KEY, JSON.stringify(stats));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isSelectedGameId(value: string): value is SelectedGameId {
  return (
    value === BLACKJACK_GAME_ID ||
    Object.prototype.hasOwnProperty.call(GAMES, value)
  );
}

function isValidGameStats(value: unknown): value is GameStats {
  if (!isRecord(value)) return false;
  return (
    isNonNegativeSafeInteger(value.handsPlayed) &&
    isNonNegativeSafeInteger(value.wageredCents) &&
    isNonNegativeSafeInteger(value.paidOutCents)
  );
}

function isNonNegativeSafeInteger(value: unknown): value is number {
  return Number.isSafeInteger(value) && typeof value === "number" && value >= 0;
}
