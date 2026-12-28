import {
  HAND_DISPLAY_NAMES,
  HAND_PRIORITY,
  type WinningHand,
} from "./handCatalog";

export const BETTING_OPTIONS = [1, 2, 3, 4, 5] as const;
export type BetAmount = (typeof BETTING_OPTIONS)[number];
type FiveCoins = readonly [number, number, number, number, number];

export function defineGame<
  const P extends Partial<Record<WinningHand, FiveCoins>>,
>(name: string, rows: P) {
  type Hand = keyof P & WinningHand;

  const hands = HAND_PRIORITY.filter((h): h is Hand => h in rows);

  const payoutsPerBet = Object.fromEntries(
    BETTING_OPTIONS.map((bet, i) => [
      bet,
      Object.fromEntries(hands.map((h) => [h, (rows[h] as FiveCoins)[i]])),
    ]),
  ) as Record<BetAmount, Record<Hand, number>>;

  const displayNames = Object.fromEntries(
    hands.map((h) => [h, HAND_DISPLAY_NAMES[h]]),
  ) as Record<Hand, string>;

  return { name, hands, payoutsPerBet, displayNames };
}

export type HandOf<G extends { hands: readonly unknown[] }> =
  G["hands"][number];
