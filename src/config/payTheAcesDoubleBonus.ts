import { HAND_DISPLAY_NAMES, HAND_TYPES, type BetAmount } from "./gameConfig";

export const PAY_THE_ACES_HAND_TYPES = {
  ROYAL_FLUSH: "royal_flush",
  STRAIGHT_FLUSH: "straight_flush",
  FOUR_ACES: "four_aces",
  FOUR_TWOS_THREE_FOURS: "four_twos_three_fours",
  FOUR_FIVES_THRU_KINGS: "four_fives_thru_kings",
  FULL_HOUSE: "full_house",
  FLUSH: "flush",
  STRAIGHT: "straight",
  THREE_OF_A_KIND: "three_of_a_kind",
  TWO_PAIR: "two_pair",
  PAIR: "pair",
} as const;

export type PayTheAcesHand =
  (typeof PAY_THE_ACES_HAND_TYPES)[keyof typeof PAY_THE_ACES_HAND_TYPES];

export const PAY_THE_ACES_HAND_NAMES: Record<PayTheAcesHand, string> = {
  [PAY_THE_ACES_HAND_TYPES.ROYAL_FLUSH]:
    HAND_DISPLAY_NAMES[HAND_TYPES.ROYAL_FLUSH],
  [PAY_THE_ACES_HAND_TYPES.STRAIGHT_FLUSH]:
    HAND_DISPLAY_NAMES[HAND_TYPES.STRAIGHT_FLUSH],
  [PAY_THE_ACES_HAND_TYPES.FOUR_ACES]: HAND_DISPLAY_NAMES[HAND_TYPES.FOUR_ACES],
  [PAY_THE_ACES_HAND_TYPES.FOUR_TWOS_THREE_FOURS]:
    HAND_DISPLAY_NAMES[HAND_TYPES.FOUR_TWOS_THREE_FOURS],
  [PAY_THE_ACES_HAND_TYPES.FOUR_FIVES_THRU_KINGS]:
    HAND_DISPLAY_NAMES[HAND_TYPES.FOUR_FIVES_THRU_KINGS],
  [PAY_THE_ACES_HAND_TYPES.FULL_HOUSE]:
    HAND_DISPLAY_NAMES[HAND_TYPES.FULL_HOUSE],
  [PAY_THE_ACES_HAND_TYPES.FLUSH]: HAND_DISPLAY_NAMES[HAND_TYPES.FLUSH],
  [PAY_THE_ACES_HAND_TYPES.STRAIGHT]: HAND_DISPLAY_NAMES[HAND_TYPES.STRAIGHT],
  [PAY_THE_ACES_HAND_TYPES.THREE_OF_A_KIND]:
    HAND_DISPLAY_NAMES[HAND_TYPES.THREE_OF_A_KIND],
  [PAY_THE_ACES_HAND_TYPES.TWO_PAIR]: HAND_DISPLAY_NAMES[HAND_TYPES.TWO_PAIR],
  [PAY_THE_ACES_HAND_TYPES.PAIR]: "PAIR",
};

const HAND_PAYOUTS = [
  { hand: PAY_THE_ACES_HAND_TYPES.ROYAL_FLUSH, oneCoin: 800 },
  { hand: PAY_THE_ACES_HAND_TYPES.STRAIGHT_FLUSH, oneCoin: 50 },
  { hand: PAY_THE_ACES_HAND_TYPES.FOUR_ACES, oneCoin: 80 },
  { hand: PAY_THE_ACES_HAND_TYPES.FOUR_TWOS_THREE_FOURS, oneCoin: 40 },
  { hand: PAY_THE_ACES_HAND_TYPES.FOUR_FIVES_THRU_KINGS, oneCoin: 25 },
  { hand: PAY_THE_ACES_HAND_TYPES.FULL_HOUSE, oneCoin: 8 },
  { hand: PAY_THE_ACES_HAND_TYPES.FLUSH, oneCoin: 5 },
  { hand: PAY_THE_ACES_HAND_TYPES.STRAIGHT, oneCoin: 4 },
  { hand: PAY_THE_ACES_HAND_TYPES.THREE_OF_A_KIND, oneCoin: 2 },
  { hand: PAY_THE_ACES_HAND_TYPES.TWO_PAIR, oneCoin: 1 },
  { hand: PAY_THE_ACES_HAND_TYPES.PAIR, oneCoin: 1 },
] as const satisfies readonly { hand: PayTheAcesHand; oneCoin: number }[];

function getHandPayouts(bet: BetAmount): Record<PayTheAcesHand, number> {
  return Object.fromEntries(
    HAND_PAYOUTS.map(({ hand, oneCoin }) => [hand, oneCoin * bet]),
  ) as Record<PayTheAcesHand, number>;
}

export const PAY_THE_ACES_PAYOUTS_PER_BET: Record<
  BetAmount,
  Record<PayTheAcesHand, number>
> = {
  1: getHandPayouts(1),
  2: getHandPayouts(2),
  3: getHandPayouts(3),
  4: getHandPayouts(4),
  5: getHandPayouts(5),
};

export const PAY_THE_ACES_BONUS_HAND_TYPES = {
  FOUR_ACES_NO_FACES: "four_aces_no_faces",
  THREE_ACES_NO_FACES: "three_aces_no_faces",
  TWO_ACES_NO_FACES: "two_aces_no_faces",
  ONE_ACE_NO_FACES: "one_ace_no_faces",
} as const;

export type PayTheAcesBonusHand =
  (typeof PAY_THE_ACES_BONUS_HAND_TYPES)[keyof typeof PAY_THE_ACES_BONUS_HAND_TYPES];

export const PAY_THE_ACES_BONUS_HAND_NAMES: Record<
  PayTheAcesBonusHand,
  string
> = {
  [PAY_THE_ACES_BONUS_HAND_TYPES.FOUR_ACES_NO_FACES]:
    "FOUR ACES NO FACES DEALT",
  [PAY_THE_ACES_BONUS_HAND_TYPES.THREE_ACES_NO_FACES]:
    "THREE ACES NO FACES DEALT",
  [PAY_THE_ACES_BONUS_HAND_TYPES.TWO_ACES_NO_FACES]: "TWO ACES NO FACES DEALT",
  [PAY_THE_ACES_BONUS_HAND_TYPES.ONE_ACE_NO_FACES]: "ONE ACE NO FACES DEALT",
};

const BONUS_PAYOUTS = [
  { hand: PAY_THE_ACES_BONUS_HAND_TYPES.FOUR_ACES_NO_FACES, oneCoin: 500 },
  { hand: PAY_THE_ACES_BONUS_HAND_TYPES.THREE_ACES_NO_FACES, oneCoin: 50 },
  { hand: PAY_THE_ACES_BONUS_HAND_TYPES.TWO_ACES_NO_FACES, oneCoin: 2 },
  { hand: PAY_THE_ACES_BONUS_HAND_TYPES.ONE_ACE_NO_FACES, oneCoin: 1 },
] as const satisfies readonly {
  hand: PayTheAcesBonusHand;
  oneCoin: number;
}[];

function getBonusPayouts(bet: BetAmount): Record<PayTheAcesBonusHand, number> {
  return Object.fromEntries(
    BONUS_PAYOUTS.map(({ hand, oneCoin }) => [hand, oneCoin * bet]),
  ) as Record<PayTheAcesBonusHand, number>;
}

export const PAY_THE_ACES_BONUS_PAYOUTS_PER_BET: Record<
  BetAmount,
  Record<PayTheAcesBonusHand, number>
> = {
  1: getBonusPayouts(1),
  2: getBonusPayouts(2),
  3: getBonusPayouts(3),
  4: getBonusPayouts(4),
  5: getBonusPayouts(5),
};
