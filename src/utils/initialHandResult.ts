import type { BetAmount } from "../config/gameConfig";
import type { GameDefinition, HandRank } from "../config/games";
import { SHOCKWAVE_MODE_PAYOUTS_PER_BET } from "../config/shockwavePoker";

export interface InitialHandResult {
  rank: HandRank;
  title: string;
  payoutCredits: number;
}

export function getInitialHandResult(
  game: GameDefinition,
  cardIds: readonly number[],
  bet: BetAmount,
  shockwaveActive = false,
): InitialHandResult | null {
  const rank = game.evaluateInitialHand(cardIds);
  if (rank === null) return null;

  const payoutCredits = getPayoutsFor(game, shockwaveActive)[bet][rank];
  const title = game.handNames[rank];
  if (payoutCredits === undefined || title === undefined) return null;

  return { rank, title, payoutCredits };
}

export function getInitialBonusResult(
  game: GameDefinition,
  cardIds: readonly number[],
  bet: BetAmount,
): InitialHandResult | null {
  const bonusPaytable = game.initialBonusPaytable;
  if (bonusPaytable === undefined) return null;

  const rank = bonusPaytable.evaluateInitialHand(cardIds);
  if (rank === null) return null;

  const payoutCredits = bonusPaytable.payoutsPerBet[bet][rank];
  const title = bonusPaytable.handNames[rank];
  if (payoutCredits === undefined || title === undefined) return null;

  return { rank, title, payoutCredits };
}
export function getPayoutsFor(
  game: GameDefinition,
  shockwaveActive: boolean,
): GameDefinition["payoutsPerBet"] {
  if (game.id === "shockwave-poker" && shockwaveActive) {
    return SHOCKWAVE_MODE_PAYOUTS_PER_BET;
  }
  return game.payoutsPerBet;
}
