import type { GameBetAmount } from "../config/gameConfig";
import type { GameDefinition, HandRank } from "../config/games";

export interface InitialHandResult {
  rank: HandRank;
  title: string;
  payoutCredits: number;
}

export function getInitialHandResult(
  game: GameDefinition,
  cardIds: readonly number[],
  bet: GameBetAmount,
): InitialHandResult | null {
  const rank = game.evaluateInitialHand(cardIds);
  if (rank === null) return null;

  const payoutsForBet = game.payoutsPerBet[bet];
  if (payoutsForBet === undefined) return null;
  const payoutCredits = payoutsForBet[rank];
  const title = game.handNames[rank];
  if (payoutCredits === undefined || title === undefined) return null;

  return { rank, title, payoutCredits };
}

export function getInitialBonusResult(
  game: GameDefinition,
  cardIds: readonly number[],
  bet: GameBetAmount,
): InitialHandResult | null {
  const bonusPaytable = game.initialBonusPaytable;
  if (bonusPaytable === undefined) return null;

  const rank = bonusPaytable.evaluateInitialHand(cardIds);
  if (rank === null) return null;

  const payoutsForBet = bonusPaytable.payoutsPerBet[bet];
  if (payoutsForBet === undefined) return null;
  const payoutCredits = payoutsForBet[rank];
  const title = bonusPaytable.handNames[rank];
  if (payoutCredits === undefined || title === undefined) return null;

  return { rank, title, payoutCredits };
}
