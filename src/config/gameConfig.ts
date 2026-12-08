export const BETTING_OPTIONS = [1, 2, 3, 4, 5] as const;
export const DEFAULT_BETTING_INDEX = 0;
export type BetAmount = (typeof BETTING_OPTIONS)[number];

export const HAND_TYPES = Object.freeze({
  ROYAL_FLUSH: "royal_flush",
  STRAIGHT_FLUSH: "straight_flush",
  FOUR_ACES_WITH_ANY_TWO_THREE_FOUR: "four_aces_with_any_two_three_four",
  FOUR_TWOS_THREE_FOURS_WITH_ACE_TWO_THREE_FOUR:
    "four_twos_threes_fours_with_ace_two_three_four",
  FOUR_ACES: "four_aces",
  FOUR_TWOS_THREE_FOURS: "four_twos_threes_fours",
  FOUR_FIVES_THRU_KINGS: "four_fives_thru_kings",
  FULL_HOUSE: "full_house",
  FLUSH: "flush",
  STRAIGHT: "straight",
  THREE_OF_A_KIND: "three_of_a_kind",
  TWO_PAIR: "two_pair",
  JACKS_OR_BETTER: "jacks_or_better",
  HIGH_CARD: "high_card", // Losing hand
});

export const HAND_DISPLAY_NAMES = {
  [HAND_TYPES.ROYAL_FLUSH]: "ROYAL FLUSH",
  [HAND_TYPES.STRAIGHT_FLUSH]: "STRAIGHT FLUSH",
  [HAND_TYPES.FOUR_ACES_WITH_ANY_TWO_THREE_FOUR]: "4 ACES WITH ANY 2,3,4",
  [HAND_TYPES.FOUR_TWOS_THREE_FOURS_WITH_ACE_TWO_THREE_FOUR]:
    "4 2s, 3s, 4s W/ ACE,2,3,4",
  [HAND_TYPES.FOUR_ACES]: "4 ACES",
  [HAND_TYPES.FOUR_TWOS_THREE_FOURS]: "4 2s, 3s, 4s",
  [HAND_TYPES.FOUR_FIVES_THRU_KINGS]: "4 5s THRU KINGS",
  [HAND_TYPES.FULL_HOUSE]: "FULL HOUSE",
  [HAND_TYPES.FLUSH]: "FLUSH",
  [HAND_TYPES.STRAIGHT]: "STRAIGHT",
  [HAND_TYPES.THREE_OF_A_KIND]: "3 OF A KIND",
  [HAND_TYPES.TWO_PAIR]: "TWO PAIR",
  [HAND_TYPES.JACKS_OR_BETTER]: "JACKS OR BETTER",
};

type WinningHand = Exclude<
  (typeof HAND_TYPES)[keyof typeof HAND_TYPES],
  typeof HAND_TYPES.HIGH_CARD
>;

export const PAYOUTS_PER_BET: Record<BetAmount, Record<WinningHand, number>> = {
  1: {
    [HAND_TYPES.ROYAL_FLUSH]: 250,
    [HAND_TYPES.STRAIGHT_FLUSH]: 50,
    [HAND_TYPES.FOUR_ACES_WITH_ANY_TWO_THREE_FOUR]: 400,
    [HAND_TYPES.FOUR_TWOS_THREE_FOURS_WITH_ACE_TWO_THREE_FOUR]: 160,
    [HAND_TYPES.FOUR_ACES]: 160,
    [HAND_TYPES.FOUR_TWOS_THREE_FOURS]: 80,
    [HAND_TYPES.FOUR_FIVES_THRU_KINGS]: 50,
    [HAND_TYPES.FULL_HOUSE]: 9,
    [HAND_TYPES.FLUSH]: 6,
    [HAND_TYPES.STRAIGHT]: 4,
    [HAND_TYPES.THREE_OF_A_KIND]: 3,
    [HAND_TYPES.TWO_PAIR]: 1,
    [HAND_TYPES.JACKS_OR_BETTER]: 1,
  },
  2: {
    [HAND_TYPES.ROYAL_FLUSH]: 500,
    [HAND_TYPES.STRAIGHT_FLUSH]: 100,
    [HAND_TYPES.FOUR_ACES_WITH_ANY_TWO_THREE_FOUR]: 800,
    [HAND_TYPES.FOUR_TWOS_THREE_FOURS_WITH_ACE_TWO_THREE_FOUR]: 320,
    [HAND_TYPES.FOUR_ACES]: 320,
    [HAND_TYPES.FOUR_TWOS_THREE_FOURS]: 160,
    [HAND_TYPES.FOUR_FIVES_THRU_KINGS]: 100,
    [HAND_TYPES.FULL_HOUSE]: 18,
    [HAND_TYPES.FLUSH]: 12,
    [HAND_TYPES.STRAIGHT]: 8,
    [HAND_TYPES.THREE_OF_A_KIND]: 6,
    [HAND_TYPES.TWO_PAIR]: 2,
    [HAND_TYPES.JACKS_OR_BETTER]: 2,
  },
  3: {
    [HAND_TYPES.ROYAL_FLUSH]: 750,
    [HAND_TYPES.STRAIGHT_FLUSH]: 150,
    [HAND_TYPES.FOUR_ACES_WITH_ANY_TWO_THREE_FOUR]: 1200,
    [HAND_TYPES.FOUR_TWOS_THREE_FOURS_WITH_ACE_TWO_THREE_FOUR]: 480,
    [HAND_TYPES.FOUR_ACES]: 480,
    [HAND_TYPES.FOUR_TWOS_THREE_FOURS]: 240,
    [HAND_TYPES.FOUR_FIVES_THRU_KINGS]: 150,
    [HAND_TYPES.FULL_HOUSE]: 27,
    [HAND_TYPES.FLUSH]: 18,
    [HAND_TYPES.STRAIGHT]: 12,
    [HAND_TYPES.THREE_OF_A_KIND]: 9,
    [HAND_TYPES.TWO_PAIR]: 3,
    [HAND_TYPES.JACKS_OR_BETTER]: 3,
  },
  4: {
    [HAND_TYPES.ROYAL_FLUSH]: 1000,
    [HAND_TYPES.STRAIGHT_FLUSH]: 200,
    [HAND_TYPES.FOUR_ACES_WITH_ANY_TWO_THREE_FOUR]: 1600,
    [HAND_TYPES.FOUR_TWOS_THREE_FOURS_WITH_ACE_TWO_THREE_FOUR]: 640,
    [HAND_TYPES.FOUR_ACES]: 640,
    [HAND_TYPES.FOUR_TWOS_THREE_FOURS]: 320,
    [HAND_TYPES.FOUR_FIVES_THRU_KINGS]: 200,
    [HAND_TYPES.FULL_HOUSE]: 36,
    [HAND_TYPES.FLUSH]: 24,
    [HAND_TYPES.STRAIGHT]: 16,
    [HAND_TYPES.THREE_OF_A_KIND]: 12,
    [HAND_TYPES.TWO_PAIR]: 4,
    [HAND_TYPES.JACKS_OR_BETTER]: 4,
  },
  5: {
    [HAND_TYPES.ROYAL_FLUSH]: 4000,
    [HAND_TYPES.STRAIGHT_FLUSH]: 250,
    [HAND_TYPES.FOUR_ACES_WITH_ANY_TWO_THREE_FOUR]: 2000,
    [HAND_TYPES.FOUR_TWOS_THREE_FOURS_WITH_ACE_TWO_THREE_FOUR]: 800,
    [HAND_TYPES.FOUR_ACES]: 800,
    [HAND_TYPES.FOUR_TWOS_THREE_FOURS]: 400,
    [HAND_TYPES.FOUR_FIVES_THRU_KINGS]: 250,
    [HAND_TYPES.FULL_HOUSE]: 45,
    [HAND_TYPES.FLUSH]: 30,
    [HAND_TYPES.STRAIGHT]: 20,
    [HAND_TYPES.THREE_OF_A_KIND]: 15,
    [HAND_TYPES.TWO_PAIR]: 5,
    [HAND_TYPES.JACKS_OR_BETTER]: 5,
  },
};

export const GAME_STATES = {
  Game_Over: "GAME_OVER",
  Awaiting_Holds: "AWAITING_HOLDS",
  Awaiting_Stack_Selection: "AWAITING_STACK_SELECTION",
} as const;

export type GameState = (typeof GAME_STATES)[keyof typeof GAME_STATES];

interface DenomInfo {
  valueCents: number;
  image: string;
}

export type Denomination =
  | "1c"
  | "2c"
  | "5c"
  | "10c"
  | "25c"
  | "1d"
  | "5d"
  | "10d"
  | "25d"
  | "50d"
  | "100d"
  | "250d"
  | "500d"
  | "1000d"
  | "2000d"
  | "5000d";

export const DENOMINATIONS: Record<Denomination, DenomInfo> = {
  "1c": { valueCents: 1, image: "1c.png" },
  "2c": { valueCents: 2, image: "2c.png" },
  "5c": { valueCents: 5, image: "5c.png" },
  "10c": { valueCents: 10, image: "10c.png" },
  "25c": { valueCents: 25, image: "25c.png" },
  "1d": { valueCents: 100, image: "1d.png" },
  "5d": { valueCents: 500, image: "5d.png" },
  "10d": { valueCents: 1000, image: "10d.png" },
  "25d": { valueCents: 2500, image: "25d.png" },
  "50d": { valueCents: 5000, image: "50d.png" },
  "100d": { valueCents: 10000, image: "100d.png" },
  "250d": { valueCents: 25000, image: "250d.png" },
  "500d": { valueCents: 50000, image: "500d.png" },
  "1000d": { valueCents: 100000, image: "1000d.png" },
  "2000d": { valueCents: 200000, image: "2000d.png" },
  "5000d": { valueCents: 500000, image: "5000d.png" },
} as const;
