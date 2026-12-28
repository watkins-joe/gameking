export const HAND_CATALOG = {
  ROYAL_FLUSH: "ROYAL FLUSH",
  STRAIGHT_FLUSH: "STRAIGHT FLUSH",

  // kicker variants (must be checked before plain quads)
  FOUR_ACES_WITH_ANY_JACK_QUEEN_KING: "4 ACES W/ANY J,Q,K",
  FOUR_JACKS_QUEENS_KINGS_WITH_ANY_JACK_QUEEN_KING_ACE:
    "4 Js,Qs,Ks W/ANY J,Q,K,A",
  FOUR_ACES_WITH_ANY_TWO_THREE_FOUR: "4 ACES W/ANY 2,3,4",
  FOUR_TWOS_THREES_FOURS_WITH_ACE_TWO_THREE_FOUR: "4 2s,3s,4s W/ACE,2,3,4",

  // plain quad groups
  FOUR_ACES: "4 ACES",
  FOUR_JACKS_QUEENS_KINGS: "4 JACKS, QUEENS, KINGS",
  FOUR_TWOS_THREES_FOURS: "4 2s,3s,4s",
  FOUR_FIVES_THRU_KINGS: "4 5s THRU Ks",
  FOUR_TWOS_THRU_TENS: "4 2s THRU 10s",
  FOUR_OF_A_KIND: "4 OF A KIND",

  FULL_HOUSE: "FULL HOUSE",
  FLUSH: "FLUSH",
  STRAIGHT: "STRAIGHT",
  THREE_OF_A_KIND: "3 OF A KIND",
  TWO_PAIR: "TWO PAIR",
  JACKS_OR_BETTER: "JACKS OR BETTER",
  HIGH_CARD: "NO WIN",
} as const;

export type HandType = keyof typeof HAND_CATALOG;
export type WinningHand = Exclude<HandType, "HIGH_CARD">;

export const HAND_PRIORITY = Object.keys(HAND_CATALOG) as HandType[];

export const H = Object.fromEntries(HAND_PRIORITY.map((k) => [k, k])) as {
  [K in HandType]: K;
};

export const HAND_DISPLAY_NAMES: Readonly<Record<HandType, string>> =
  HAND_CATALOG;
