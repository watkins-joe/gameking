import type { BetAmount } from "./gameConfig";

export const ACES_BONUS_HAND_TYPES = {
  ROYAL_FLUSH: "royal_flush",
  STRAIGHT_FLUSH: "straight_flush",
  FOUR_ACES_ACE$X_OR_XACE$: "four_aces_ACE$X_or_XACE$",
  FOUR_ACES: "four_aces",
  FOUR_TWOS_THREE_FOURS: "four_twos_threes_fours",
  FOUR_FIVES_THRU_KINGS: "four_fives_thru_kings",
  FULL_HOUSE: "full_house",
  FLUSH: "flush",
  STRAIGHT: "straight",
  THREE_OF_A_KIND: "three_of_a_kind",
  TWO_PAIR: "two_pair",
  JACKS_OR_BETTER: "jacks_or_better",
} as const;

type AcesBonusHand =
  (typeof ACES_BONUS_HAND_TYPES)[keyof typeof ACES_BONUS_HAND_TYPES];

export const ACES_BONUS_HAND_DISPLAY_NAMES: Record<AcesBonusHand, string> = {
  [ACES_BONUS_HAND_TYPES.ROYAL_FLUSH]: "ROYAL FLUSH",
  [ACES_BONUS_HAND_TYPES.STRAIGHT_FLUSH]: "STRAIGHT FLUSH",
  [ACES_BONUS_HAND_TYPES.FOUR_ACES_ACE$X_OR_XACE$]: "4 ACES: ACE$- OR -ACE$",
  [ACES_BONUS_HAND_TYPES.FOUR_ACES]: "4 ACES",
  [ACES_BONUS_HAND_TYPES.FOUR_TWOS_THREE_FOURS]: "4 2s, 3s, 4s",
  [ACES_BONUS_HAND_TYPES.FOUR_FIVES_THRU_KINGS]: "4 5s THRU KINGS",
  [ACES_BONUS_HAND_TYPES.FULL_HOUSE]: "FULL HOUSE",
  [ACES_BONUS_HAND_TYPES.FLUSH]: "FLUSH",
  [ACES_BONUS_HAND_TYPES.STRAIGHT]: "STRAIGHT",
  [ACES_BONUS_HAND_TYPES.THREE_OF_A_KIND]: "3 OF A KIND",
  [ACES_BONUS_HAND_TYPES.TWO_PAIR]: "TWO PAIR",
  [ACES_BONUS_HAND_TYPES.JACKS_OR_BETTER]: "JACKS OR BETTER",
};

const PAYOUT_ROWS = [
  {
    hand: ACES_BONUS_HAND_TYPES.ROYAL_FLUSH,
    payouts: [250, 500, 750, 1000, 4000],
  },
  {
    hand: ACES_BONUS_HAND_TYPES.STRAIGHT_FLUSH,
    payouts: [50, 100, 150, 200, 250],
  },
  {
    hand: ACES_BONUS_HAND_TYPES.FOUR_ACES_ACE$X_OR_XACE$,
    payouts: [500, 1000, 1500, 2000, 8000],
  },
  {
    hand: ACES_BONUS_HAND_TYPES.FOUR_ACES,
    payouts: [80, 160, 240, 320, 400],
  },
  {
    hand: ACES_BONUS_HAND_TYPES.FOUR_TWOS_THREE_FOURS,
    payouts: [40, 80, 120, 160, 200],
  },
  {
    hand: ACES_BONUS_HAND_TYPES.FOUR_FIVES_THRU_KINGS,
    payouts: [25, 50, 75, 100, 125],
  },
  {
    hand: ACES_BONUS_HAND_TYPES.FULL_HOUSE,
    payouts: [9, 18, 27, 36, 45],
  },
  {
    hand: ACES_BONUS_HAND_TYPES.FLUSH,
    payouts: [6, 12, 18, 24, 30],
  },
  {
    hand: ACES_BONUS_HAND_TYPES.STRAIGHT,
    payouts: [4, 8, 12, 16, 20],
  },
  {
    hand: ACES_BONUS_HAND_TYPES.THREE_OF_A_KIND,
    payouts: [3, 6, 9, 12, 15],
  },
  {
    hand: ACES_BONUS_HAND_TYPES.TWO_PAIR,
    payouts: [1, 2, 3, 4, 5],
  },
  {
    hand: ACES_BONUS_HAND_TYPES.JACKS_OR_BETTER,
    payouts: [1, 2, 3, 4, 5],
  },
] as const satisfies readonly {
  hand: AcesBonusHand;
  payouts: readonly [number, number, number, number, number];
}[];

function getPayoutsForBet(betIndex: number): Record<AcesBonusHand, number> {
  return Object.fromEntries(
    PAYOUT_ROWS.map(({ hand, payouts }) => [hand, payouts[betIndex]]),
  ) as Record<AcesBonusHand, number>;
}

export const ACES_BONUS_PAYOUTS_PER_BET: Record<
  BetAmount,
  Record<AcesBonusHand, number>
> = {
  1: getPayoutsForBet(0),
  2: getPayoutsForBet(1),
  3: getPayoutsForBet(2),
  4: getPayoutsForBet(3),
  5: getPayoutsForBet(4),
};
