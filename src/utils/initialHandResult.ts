import type { BetAmount } from "../config/gameConfig";
import type { GameDefinition, HandRank } from "../config/games";

export interface InitialHandResult {
  rank: HandRank;
  title: string;
  payoutCredits: number;
}

export function getInitialHandResult(
  game: GameDefinition,
  cardIds: readonly number[],
  bet: BetAmount,
): InitialHandResult | null {
  const rank = game.evaluateInitialHand(cardIds);
  if (rank === null) return null;

  const payoutCredits = game.payoutsPerBet[bet][rank];
  const title = game.handNames[rank];
  if (payoutCredits === undefined || title === undefined) return null;

  return { rank, title, payoutCredits };
}
