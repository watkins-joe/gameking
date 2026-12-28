import type { WinningHand } from "../constants/handCatalog";
import { evaluateAcesAndFacesDDBHand } from "../utils/evaluateAcesAndFacesDoubleDoubleBonusHand";
import { evaluateAcesBonusHand } from "../utils/evaluateAcesBonusHand";
import { evaluateDeucesWildHand } from "../utils/evaluateDeucesWildHand";
import { evaluateHand } from "../utils/evaluateHands";
import {
  evaluatePayTheAcesDoubleBonusHand,
  evaluatePayTheAcesDoubleBonusInitialBonus,
} from "../utils/evaluatePayTheAcesDoubleBonusHand";
import { evaluatePickPairsDeucesWildHand } from "../utils/evaluatePickPairsDeucesWildHand";
import { evaluatePickPairsDoubleDoubleBonusHand } from "../utils/evaluatePickPairsDoubleDoubleBonusHand";
import { evaluatePickPairsInitialHand } from "../utils/evaluatePickPairsInitialHand";
import { evaluateRoyalAcesBonusHand } from "../utils/evaluateRoyalAcesBonusHand";
import { evaluateShockwaveHand } from "../utils/evaluateShockwaveHand";
import { evaluateTripleDoubleBonusHand } from "../utils/evaluateTripleDoubleBonusHand";
import {
  ACES_AND_FACES_DDB_HAND_NAMES,
  ACES_AND_FACES_DDB_PAYOUTS_PER_BET,
} from "./acesAndFacesDDB";
import {
  ACES_BONUS_HAND_DISPLAY_NAMES as ACES_BONUS_HAND_NAMES,
  ACES_BONUS_PAYOUTS_PER_BET,
} from "./acesBonus";
import {
  DEUCES_WILD_HAND_DISPLAY_NAMES,
  DEUCES_WILD_PAYOUTS_PER_BET,
} from "./deucesWildConfig";
import {
  HAND_DISPLAY_NAMES,
  PAYOUTS_PER_BET,
  type BetAmount,
} from "./gameConfig";
import {
  PAY_THE_ACES_BONUS_HAND_NAMES,
  PAY_THE_ACES_BONUS_PAYOUTS_PER_BET,
  PAY_THE_ACES_HAND_NAMES,
  PAY_THE_ACES_PAYOUTS_PER_BET,
} from "./payTheAcesDoubleBonus";
import {
  PICK_PAIRS_HAND_NAMES,
  PICK_PAIRS_PAYOUTS_PER_BET,
} from "./pickPairsConfig";
import {
  PICK_PAIRS_DEUCES_WILD_HAND_NAMES,
  PICK_PAIRS_DEUCES_WILD_PAYOUTS_PER_BET,
} from "./pickPairsDeucesWildConfig";
import {
  ROYAL_ACES_BONUS_HAND_NAMES,
  ROYAL_ACES_PAYOUTS_PER_BET,
} from "./royalAcesBonus";
import { SHOCKWAVE_POKER } from "./shockwavePoker";
import { TRIPLE_DOUBLE_BONUS } from "./tripleDoubleBonus";

export type GameId =
  | "double-double-bonus"
  | "deuces-wild-double-bonus"
  | "pick-a-pair-double-double-bonus"
  | "pick-a-pair-deuces-wild"
  | "aces-bonus"
  | "pay-the-aces-double-bonus"
  | "royal-aces-bonus"
  | "aces-and-faces-double-double-bonus"
  | "triple-double-bonus"
  | "shockwave-poker";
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
  hands?: readonly WinningHand[]; // FIXME: Remove ? once all games use defineGame
  initialBonusPaytable?: {
    title: string;
    handNames: Readonly<Record<HandRank, string>>;
    payoutsPerBet: GamePayoutTable;
    evaluateInitialHand: (cardIds: readonly number[]) => HandRank | null;
  };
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

export function getAcesBonusCardAsset(cardId: number): CardAsset {
  const isAce = cardId % 13 === 12;
  const filename = isAce
    ? `${cardId}-AB.png`
    : `${String(cardId).padStart(2, "0")}.png`;
  return {
    src: `/assets/cards/${filename}`,
    alt: isAce ? "Bonus Ace" : "Card Face",
  };
}

export const DEFAULT_GAME_ID: GameId = "double-double-bonus";

type GamePaytable = {
  displayNames: Readonly<Record<string, string>>;
  payoutsPerBet: GamePayoutTable;
  hands: readonly WinningHand[];
};

type DrawGameOptions = Pick<
  GameDefinition,
  "id" | "name" | "image" | "evaluateHand" | "getCardAsset"
> &
  Partial<Pick<GameDefinition, "evaluateInitialHand" | "initialBonusPaytable">>;

function draw(paytable: GamePaytable, opts: DrawGameOptions): GameDefinition {
  return {
    playMode: "draw",
    handNames: paytable.displayNames,
    payoutsPerBet: paytable.payoutsPerBet,
    hands: paytable.hands,
    evaluateInitialHand: opts.evaluateHand, // default; overridden below if provided
    ...opts,
  };
}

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
  "aces-bonus": {
    id: "aces-bonus",
    name: "ACE$ BONUS",
    image: "AB.png",
    playMode: "draw",
    handNames: ACES_BONUS_HAND_NAMES,
    payoutsPerBet: ACES_BONUS_PAYOUTS_PER_BET,
    evaluateHand: evaluateAcesBonusHand,
    evaluateInitialHand: evaluateAcesBonusHand,
    getCardAsset: getAcesBonusCardAsset,
  },
  "pay-the-aces-double-bonus": {
    id: "pay-the-aces-double-bonus",
    name: "PAY THE ACES DOUBLE BONUS",
    image: "PTADB.png",
    playMode: "draw",
    handNames: PAY_THE_ACES_HAND_NAMES,
    payoutsPerBet: PAY_THE_ACES_PAYOUTS_PER_BET,
    initialBonusPaytable: {
      title: "PAY THE ACES BONUSES",
      handNames: PAY_THE_ACES_BONUS_HAND_NAMES,
      payoutsPerBet: PAY_THE_ACES_BONUS_PAYOUTS_PER_BET,
      evaluateInitialHand: evaluatePayTheAcesDoubleBonusInitialBonus,
    },
    evaluateHand: evaluatePayTheAcesDoubleBonusHand,
    evaluateInitialHand: evaluatePayTheAcesDoubleBonusHand,
    getCardAsset: getStandardCardAsset,
  },
  "royal-aces-bonus": {
    id: "royal-aces-bonus",
    name: "ROYAL ACES BONUS",
    image: "RAB.png",
    playMode: "draw",
    handNames: ROYAL_ACES_BONUS_HAND_NAMES,
    payoutsPerBet: ROYAL_ACES_PAYOUTS_PER_BET,
    evaluateHand: evaluateRoyalAcesBonusHand,
    evaluateInitialHand: evaluateRoyalAcesBonusHand,
    getCardAsset: getStandardCardAsset,
  },
  "aces-and-faces-double-double-bonus": {
    id: "aces-and-faces-double-double-bonus",
    name: "ACES AND FACES DDB",
    image: "AAFDDB.png",
    playMode: "draw",
    handNames: ACES_AND_FACES_DDB_HAND_NAMES,
    payoutsPerBet: ACES_AND_FACES_DDB_PAYOUTS_PER_BET,
    evaluateHand: evaluateAcesAndFacesDDBHand,
    evaluateInitialHand: evaluateAcesAndFacesDDBHand,
    getCardAsset: getStandardCardAsset,
  },
  "triple-double-bonus": draw(TRIPLE_DOUBLE_BONUS, {
    id: "triple-double-bonus",
    name: "TRIPLE DOUBLE BONUS",
    image: "TDB.png",
    evaluateHand: evaluateTripleDoubleBonusHand,
    evaluateInitialHand: evaluateTripleDoubleBonusHand,
    getCardAsset: getStandardCardAsset,
  }),

  "shockwave-poker": draw(SHOCKWAVE_POKER, {
    id: "shockwave-poker",
    name: "SHOCKWAVE POKER",
    image: "SWP.png",
    evaluateHand: evaluateShockwaveHand,
    getCardAsset: getStandardCardAsset,
  }),
};
