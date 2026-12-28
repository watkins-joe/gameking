import { defineGame, type HandOf } from "../constants/defineGame";

export const TRIPLE_DOUBLE_BONUS = defineGame("Triple Double Bonus", {
  ROYAL_FLUSH: [400, 800, 1200, 1600, 4000],
  FOUR_ACES_WITH_ANY_TWO_THREE_FOUR: [400, 800, 1200, 1600, 4000],
  FOUR_TWOS_THREES_FOURS_WITH_ACE_TWO_THREE_FOUR: [400, 800, 1200, 1600, 4000],
  FOUR_ACES: [160, 320, 480, 640, 800],
  FOUR_TWOS_THREES_FOURS: [80, 160, 240, 320, 400],
  FOUR_FIVES_THRU_KINGS: [50, 100, 150, 200, 250],
  STRAIGHT_FLUSH: [50, 100, 150, 200, 250],
  FULL_HOUSE: [9, 18, 27, 36, 45],
  FLUSH: [7, 14, 21, 28, 35],
  STRAIGHT: [4, 8, 12, 16, 20],
  THREE_OF_A_KIND: [2, 4, 6, 8, 10],
  TWO_PAIR: [1, 2, 3, 4, 5],
  JACKS_OR_BETTER: [1, 2, 3, 4, 5],
});

export type TripleDoubleBonusHand = HandOf<typeof TRIPLE_DOUBLE_BONUS>;
