import {
  BETTING_OPTIONS,
  defineGame,
  type HandOf,
} from "../constants/defineGame";

export const SHOCKWAVE_MODE_QUADS_PER_COIN = 800;

const NORMAL_ROWS = {
  ROYAL_FLUSH: [800, 1600, 2400, 3200, 4000],
  STRAIGHT_FLUSH: [100, 200, 300, 400, 500],
  FOUR_OF_A_KIND: [25, 50, 75, 100, 125],
  FULL_HOUSE: [12, 24, 36, 48, 60],
  FLUSH: [8, 16, 24, 32, 40],
  STRAIGHT: [5, 10, 15, 20, 25],
  THREE_OF_A_KIND: [3, 6, 9, 12, 15],
  TWO_PAIR: [1, 2, 3, 4, 5],
  JACKS_OR_BETTER: [1, 2, 3, 4, 5],
} as const;

export const SHOCKWAVE_POKER = defineGame("Shockwave Poker", NORMAL_ROWS);

// Shockwave mode: quads pay the same as a royal flush
export const SHOCKWAVE_MODE_PAYOUTS_PER_BET = Object.fromEntries(
  BETTING_OPTIONS.map((bet) => [
    bet,
    {
      ...SHOCKWAVE_POKER.payoutsPerBet[bet],
      FOUR_OF_A_KIND: SHOCKWAVE_MODE_QUADS_PER_COIN * bet,
    },
  ]),
) as typeof SHOCKWAVE_POKER.payoutsPerBet;

export type ShockwaveHand = HandOf<typeof SHOCKWAVE_POKER>;
