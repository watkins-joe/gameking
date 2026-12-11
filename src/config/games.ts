import { evaluateDeucesWildHand } from "../utils/evaluateDeucesWildHand";
import { evaluateHand } from "../utils/evaluateHands";
import {
  DEUCES_WILD_HAND_DISPLAY_NAMES,
  DEUCES_WILD_PAYOUTS_PER_BET,
} from "./deucesWildConfig";
import {
  PICK_PAIRS_HAND_NAMES,
  PICK_PAIRS_PAYOUTS_PER_BET,
} from "./pickPairsConfig";
import {
  PICK_PAIRS_DEUCES_WILD_HAND_NAMES,
  PICK_PAIRS_DEUCES_WILD_PAYOUTS_PER_BET,
} from "./pickPairsDeucesWildConfig";
import { evaluatePickPairsDoubleDoubleBonusHand } from "../utils/evaluatePickPairsDoubleDoubleBonusHand";
import { evaluatePickPairsDeucesWildHand } from "../utils/evaluatePickPairsDeucesWildHand";
import { evaluatePickPairsInitialHand } from "../utils/evaluatePickPairsInitialHand";
import {
  HAND_DISPLAY_NAMES,
  PAYOUTS_PER_BET,
  type BetAmount,
} from "./gameConfig";

export type GameId =
  | "double-double-bonus"
  | "deuces-wild-double-bonus"
  | "pick-a-pair-double-double-bonus"
  | "pick-a-pair-deuces-wild";
export const BLACKJACK_GAME_ID = "blackjack";
export type SelectedGameId = GameId | typeof BLACKJACK_GAME_ID;
export type HandRank = string;
export type GamePlayMode = "draw" | "pick-pairs";
export type GamePayoutTable = Record<
  BetAmount,
  Readonly<Record<HandRank, number>>
>;

export interface CardAsset {
  src: string;
  alt: string;
}

export interface GameDefinition {
  id: GameId;
  name: string;
  image: string;
  playMode: GamePlayMode;
  handNames: Readonly<Record<HandRank, string>>;
  payoutsPerBet: GamePayoutTable;
  evaluateHand: (cardIds: readonly number[]) => HandRank;
  evaluateInitialHand: (cardIds: readonly number[]) => HandRank | null;
  getCardAsset: (cardId: number) => CardAsset;
}

function getStandardCardAsset(cardId: number): CardAsset {
  const filename = `${String(cardId).padStart(2, "0")}.png`;
  return { src: `/assets/cards/${filename}`, alt: "Card Face" };
}

function getDeucesWildCardAsset(cardId: number): CardAsset {
  const isDeuce = cardId % 13 === 0;
  const filename = isDeuce
    ? `${cardId}w.png`
    : `${String(cardId).padStart(2, "0")}.png`;
  return {
    src: `/assets/cards/${filename}`,
    alt: isDeuce ? "Wild Deuce" : "Card Face",
  };
}

export const DEFAULT_GAME_ID: GameId = "double-double-bonus";

export const GAMES: Record<GameId, GameDefinition> = {
  "double-double-bonus": {
    id: "double-double-bonus",
    name: "DOUBLE DBL BONUS",
    image: "DDB.png",
    playMode: "draw",
    handNames: HAND_DISPLAY_NAMES,
    payoutsPerBet: PAYOUTS_PER_BET,
    evaluateHand,
    evaluateInitialHand: evaluateHand,
    getCardAsset: getStandardCardAsset,
  },
  "deuces-wild-double-bonus": {
    id: "deuces-wild-double-bonus",
    name: "DEUCES WILD DOUBLE BONUS",
    image: "DWDB.png",
    playMode: "draw",
    handNames: DEUCES_WILD_HAND_DISPLAY_NAMES,
    payoutsPerBet: DEUCES_WILD_PAYOUTS_PER_BET,
    evaluateHand: evaluateDeucesWildHand,
    evaluateInitialHand: (cardIds) => {
      const rank = evaluateDeucesWildHand(cardIds);
      return rank === "high_card" ? null : rank;
    },
    getCardAsset: getDeucesWildCardAsset,
  },
  "pick-a-pair-double-double-bonus": {
    id: "pick-a-pair-double-double-bonus",
    name: "PICK A PAIR DDB",
    image: "PPDDB.png",
    playMode: "pick-pairs",
    handNames: PICK_PAIRS_HAND_NAMES,
    payoutsPerBet: PICK_PAIRS_PAYOUTS_PER_BET,
    evaluateHand: evaluatePickPairsDoubleDoubleBonusHand,
    evaluateInitialHand: (cardIds) =>
      evaluatePickPairsInitialHand("pick-a-pair-double-double-bonus", cardIds),
    getCardAsset: getStandardCardAsset,
  },
  "pick-a-pair-deuces-wild": {
    id: "pick-a-pair-deuces-wild",
    name: "PICK A PAIR DEUCES WILD",
    image: "PPDW.png",
    playMode: "pick-pairs",
    handNames: PICK_PAIRS_DEUCES_WILD_HAND_NAMES,
    payoutsPerBet: PICK_PAIRS_DEUCES_WILD_PAYOUTS_PER_BET,
    evaluateHand: evaluatePickPairsDeucesWildHand,
    evaluateInitialHand: (cardIds) =>
      evaluatePickPairsInitialHand("pick-a-pair-deuces-wild", cardIds),
    getCardAsset: getDeucesWildCardAsset,
  },
};
