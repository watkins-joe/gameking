import { DEUCES_WILD_HAND_TYPES } from "./deucesWildConfig";
import type { BetAmount } from "./gameConfig";

export const PICK_PAIRS_DEUCES_WILD_HAND_TYPES = {
  FIVE_OF_A_KIND: "five_of_a_kind",
  TWO_PAIR: "two_pair",
  PAIR_OF_ACES: "pair_of_aces",
} as const;

export const PICK_PAIRS_DEUCES_WILD_HAND_NAMES: Readonly<
  Record<string, string>
> = {
  [DEUCES_WILD_HAND_TYPES.ROYAL_FLUSH_NO_DEUCES]: "ROYAL FLUSH NO DEUCES",
  [DEUCES_WILD_HAND_TYPES.FOUR_DEUCES_WITH_ACE]: "4 DEUCES PLUS ACE",
  [DEUCES_WILD_HAND_TYPES.FOUR_DEUCES]: "4 DEUCES",
  [DEUCES_WILD_HAND_TYPES.ROYAL_FLUSH_WITH_DEUCE]: "ROYAL FLUSH W/ DEUCE",
  [PICK_PAIRS_DEUCES_WILD_HAND_TYPES.FIVE_OF_A_KIND]: "5 OF A KIND",
  [DEUCES_WILD_HAND_TYPES.STRAIGHT_FLUSH]: "STRAIGHT FLUSH",
  [DEUCES_WILD_HAND_TYPES.FOUR_OF_A_KIND]: "4 OF A KIND",
  [DEUCES_WILD_HAND_TYPES.FULL_HOUSE]: "FULL HOUSE",
  [DEUCES_WILD_HAND_TYPES.FLUSH]: "FLUSH",
  [DEUCES_WILD_HAND_TYPES.STRAIGHT]: "STRAIGHT",
  [DEUCES_WILD_HAND_TYPES.THREE_OF_A_KIND]: "3 OF A KIND",
  [PICK_PAIRS_DEUCES_WILD_HAND_TYPES.TWO_PAIR]: "TWO PAIR",
  [PICK_PAIRS_DEUCES_WILD_HAND_TYPES.PAIR_OF_ACES]: "PAIR OF ACES",
};

const PAYOUT_ROWS = [
  {
    hand: DEUCES_WILD_HAND_TYPES.ROYAL_FLUSH_NO_DEUCES,
    payouts: [200, 400, 600, 800, 10000],
  },
  {
    hand: DEUCES_WILD_HAND_TYPES.FOUR_DEUCES_WITH_ACE,
    payouts: [800, 1600, 2400, 3200, 4000],
  },
  {
    hand: DEUCES_WILD_HAND_TYPES.FOUR_DEUCES,
    payouts: [400, 800, 1200, 1600, 2000],
  },
  {
    hand: DEUCES_WILD_HAND_TYPES.ROYAL_FLUSH_WITH_DEUCE,
    payouts: [100, 200, 300, 400, 500],
  },
  {
    hand: PICK_PAIRS_DEUCES_WILD_HAND_TYPES.FIVE_OF_A_KIND,
    payouts: [50, 100, 150, 200, 250],
  },
  {
    hand: DEUCES_WILD_HAND_TYPES.STRAIGHT_FLUSH,
    payouts: [20, 40, 60, 80, 100],
  },
  {
    hand: DEUCES_WILD_HAND_TYPES.FOUR_OF_A_KIND,
    payouts: [9, 18, 27, 36, 45],
  },
  {
    hand: DEUCES_WILD_HAND_TYPES.FULL_HOUSE,
    payouts: [6, 12, 18, 24, 30],
  },
  {
    hand: DEUCES_WILD_HAND_TYPES.FLUSH,
    payouts: [4, 8, 12, 16, 20],
  },
  {
    hand: DEUCES_WILD_HAND_TYPES.STRAIGHT,
    payouts: [3, 6, 9, 12, 15],
  },
  {
    hand: DEUCES_WILD_HAND_TYPES.THREE_OF_A_KIND,
    payouts: [2, 4, 6, 8, 10],
  },
  {
    hand: PICK_PAIRS_DEUCES_WILD_HAND_TYPES.TWO_PAIR,
    payouts: [2, 4, 6, 8, 10],
  },
  {
    hand: PICK_PAIRS_DEUCES_WILD_HAND_TYPES.PAIR_OF_ACES,
    payouts: [1, 2, 3, 4, 5],
  },
] as const;

function getPayoutsForBet(betIndex: number): Record<string, number> {
  return Object.fromEntries(
    PAYOUT_ROWS.map(({ hand, payouts }) => [hand, payouts[betIndex]]),
  );
}

export const PICK_PAIRS_DEUCES_WILD_PAYOUTS_PER_BET: Record<
  BetAmount,
  Readonly<Record<string, number>>
> = {
  1: getPayoutsForBet(0),
  2: getPayoutsForBet(1),
  3: getPayoutsForBet(2),
  4: getPayoutsForBet(3),
  5: getPayoutsForBet(4),
};
