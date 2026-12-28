import { useEffect, useRef, useState } from "react";
import { BLACKJACK_RULES } from "../../../config/blackjackConfig";
import {
  BETTING_OPTIONS,
  DEFAULT_BETTING_INDEX,
  DENOMINATIONS,
  GAME_STATES,
  type BetAmount,
  type Denomination,
} from "../../../config/gameConfig";
import {
  BLACKJACK_GAME_ID,
  DEFAULT_GAME_ID,
  GAMES,
  type GameDefinition,
  type GameId,
  type GamePayoutTable,
  type HandRank,
  type SelectedGameId,
} from "../../../config/games";
import {
  INITIAL_HAND_STATE,
  type INITIAL_HAND_STATE_TYPE,
} from "../../../config/hands";
import type { PickPairsStackId } from "../../../config/pickPairsConfig";
import { SHOCKWAVE_MODE_PAYOUTS_PER_BET } from "../../../config/shockwavePoker";
import { H } from "../../../constants/handCatalog";
import {
  adjustBalanceCents,
  revealCard,
  setBalanceCents,
  setCurrentBet,
  setDenomination,
  setDisplayBalanceCents,
  setGameState,
  setHandResult,
  setHandState,
  setIsShockwaveModeActive,
  setPickPairsRound,
  setSelectedGameId,
  setShockwaveGamesRemaining,
  setShockwaveMaxBet,
  setWinCredits,
  STARTING_BALANCE_CENTS,
  toggleCardHold,
  type HandResult,
} from "../../../store/gameplaySlice";
import { useAppDispatch, useAppSelector } from "../../../store/hooks";
import {
  saveBalanceCents,
  saveDenomination,
  saveSelectedGame,
} from "../../../utils/balanceStorage";
import {
  canDoubleBlackjackHand,
  canSplitBlackjackHand,
  dealBlackjackOpeningHands,
  dealBlackjackTestHands,
  getBlackjackHandPayoutCredits,
  getBlackjackHandValue,
  isNaturalBlackjack,
  shouldDealerHit,
  type BlackjackPlayerHand,
} from "../../../utils/blackjack";
import { CARDS, shuffle } from "../../../utils/cards";
import {
  FOUR_DEUCES_DEBUG_HAND,
  FOUR_OF_A_KIND_DEBUG_HAND,
  parseDebugHand,
  ROYAL_FLUSH_DEBUG_HAND,
  THREE_OF_A_KIND_DEBUG_HAND,
} from "../../../utils/debugHands";
import {
  recordGameHandStarted,
  recordGamePayout,
  recordGameWager,
} from "../../../utils/gameStatsStorage";
import {
  getInitialBonusResult,
  getInitialHandResult,
} from "../../../utils/initialHandResult";
import { getPayoutCountUpProgress } from "../../../utils/payoutCountUp";
import {
  createPickPairsRound,
  getPickPairsFinalCardIds,
} from "../../../utils/pickPairs";
import { soundManager } from "../../../utils/soundManager";
import {
  DEFAULT_SOUND_VOLUME,
  loadSoundVolume,
  saveSoundVolume,
} from "../../../utils/volumeStorage";
import BlackjackTable from "../BlackjackTable/BlackjackTable";
import Controls, { type PrimaryControlAction } from "../Controls/Controls";
import { CreditMeter } from "../CreditsCounter/CreditsCounter";
import DenomModal from "../DenomModal/DenomModal";
import type { GameMenuOption } from "../GameKingMenu/GameKingMenu";
import GameKingMenu from "../GameKingMenu/GameKingMenu";
import GameMenu from "../GameMenu/GameMenu";
import GameShell from "../GameShell/GameShell";
import HandTitle from "../HandTitle/HandTitle";
import InteractiveHand from "../InteractiveHand/InteractiveHand";
import Paytable from "../Paytable/Paytable";
import PickPairsHand from "../PickPairsHand/PickPairsHand";
import ShockwavePokerShell from "../ShockwavePokerShell/ShockwavePokerShell";
import VolumeModal from "../VolumeModal/VolumeModal";
import WinMeter from "../WinMeter/WinMeter";
import "./Main.scss";
const DEAL_CARD_DELAY_MS = 120;
const BET_COLUMN_DELAY_MS = 180;
const RESET_CONFIRMATION_TIMEOUT_MS = 5000;
const PLAY_CREDITS_INITIAL_DELAY_MS = 10000;
const PLAY_CREDITS_VISIBLE_MS = 5000;
const PLAY_CREDITS_HIDDEN_MS = 5000;
const GAME_MENU_OPTIONS: GameMenuOption<SelectedGameId>[] = [
  ...Object.values(GAMES).map((game) => ({
    id: game.id,
    name: game.name,
    image: game.image,
    category: "poker" as const,
  })),
  {
    id: BLACKJACK_GAME_ID,
    name: "BLACKJACK",
    image: "blackjackGame.png",
    category: "blackjack",
  },
];

interface HandTrace {
  phase: "deal" | "draw" | "pick-a-pairs";
  gameId: GameId;
  cardIds: number[];
  rank: HandRank;
  payoutCredits: number;
}

type BlackjackRoundPhase = "idle" | "playing" | "dealer-turn";

interface BlackjackRoundState {
  phase: BlackjackRoundPhase;
  isRoundSettled: boolean;
  deck: number[];
  dealerCardIds: number[];
  dealerHoleCardHidden: boolean;
  playerHands: BlackjackPlayerHand[];
  activeHandIndex: number;
}

interface BlackjackCardReveal {
  cardId: number;
  isDealer: boolean;
  playerHandIndex?: number;
}

function createEmptyBlackjackRound(): BlackjackRoundState {
  return {
    phase: "idle",
    isRoundSettled: false,
    deck: [],
    dealerCardIds: [],
    dealerHoleCardHidden: false,
    playerHands: [],
    activeHandIndex: 0,
  };
}

function isValidBlackjackBet(bet: number): boolean {
  return (
    Number.isSafeInteger(bet) &&
    bet >= BLACKJACK_RULES.minBet &&
    bet <= BLACKJACK_RULES.maxBet
  );
}

function getInitialSoundVolume(): number {
  try {
    return loadSoundVolume(window.localStorage);
  } catch (error) {
    console.error("Unable to load the saved sound volume.", error);
    return DEFAULT_SOUND_VOLUME;
  }
}

function Main() {
  const dispatch = useAppDispatch();
  const {
    balanceCents,
    currentBet,
    denomination,
    displayBalanceCents,
    gameState,
    handResult,
    handState,
    pickPairsRound,
    selectedGameId,
    winCredits,
    shockwaveMaxBet,
    shockwaveGamesRemaining,
    isShockwaveModeActive,
  } = useAppSelector((state) => state.gameplay);
  const [isCreditsMode, setIsCreditsMode] = useState(false);
  const [soundVolume, setSoundVolume] = useState(getInitialSoundVolume);
  const [handTrace, setHandTrace] = useState<HandTrace | null>(null);
  const [initialBonusHand, setInitialBonusHand] = useState<{
    gameId: GameId;
    rank: HandRank;
  } | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [isBetting, setIsBetting] = useState(false);
  const [blackjackRound, setBlackjackRound] = useState(
    createEmptyBlackjackRound,
  );
  const [blackjackBet, setBlackjackBet] = useState<number>(() =>
    isValidBlackjackBet(currentBet) ? currentBet : BLACKJACK_RULES.minBet,
  );
  const [isBlackjackDrawing, setIsBlackjackDrawing] = useState(false);
  const [activeModal, setActiveModal] = useState<
    "denomination" | "game-selection" | "gamekingmenu" | "volume" | null
  >(null);
  const [isGameKingDenomModalOpen, setIsGameKingDenomModalOpen] =
    useState(false);
  const [isGameKingVolumeModalOpen, setIsGameKingVolumeModalOpen] =
    useState(false);
  const [activeBetColumn, setActiveBetColumn] = useState<BetAmount | null>(
    BETTING_OPTIONS[DEFAULT_BETTING_INDEX],
  );
  const lastDealtBetRef = useRef<BetAmount>(
    BETTING_OPTIONS[DEFAULT_BETTING_INDEX],
  );
  const dealTimeoutRef = useRef<number | null>(null);
  const blackjackTimeoutRef = useRef<number | null>(null);
  const payoutAnimationFrameRef = useRef<number | null>(null);
  const finishPayoutCountUpRef = useRef<(() => void) | null>(null);
  const resetConfirmationTimeoutRef = useRef<number | null>(null);
  const [isResetConfirmationActive, setIsResetConfirmationActive] =
    useState(false);
  const [isCountingPayout, setIsCountingPayout] = useState(false);
  const [isPlayCreditsVisible, setIsPlayCreditsVisible] = useState(false);

  const denominationValueCents = DENOMINATIONS[denomination].valueCents;
  const activeBlackjackBet = isValidBlackjackBet(blackjackBet)
    ? blackjackBet
    : BLACKJACK_RULES.minBet;
  const displayBalanceRef = useRef(displayBalanceCents);
  useEffect(() => {
    displayBalanceRef.current = displayBalanceCents;
  }, [displayBalanceCents]);
  const isBlackjackSelected = selectedGameId === BLACKJACK_GAME_ID;
  const selectedGame =
    GAMES[isBlackjackSelected ? DEFAULT_GAME_ID : selectedGameId];
  const debugParams = new URLSearchParams(window.location.search);
  const isHandTraceEnabled = debugParams.get("trace") === "hand";
  const debugMode = import.meta.env.DEV ? debugParams.get("debug") : null;
  const isRoyalFlushDebug = debugMode === "royal-flush";
  const isThreeOfAKindDebug = debugMode === "three-of-a-kind";
  const isFourOfAKindDebug = debugMode === "four-of-a-kind";
  const isFourDeucesDebug = debugMode === "four-deuces";
  const isCustomHandDebug = debugMode === "custom-hand";
  const betCostCents = currentBet * denominationValueCents;
  const canAffordBet = balanceCents >= betCostCents;
  const maxBet = BETTING_OPTIONS[BETTING_OPTIONS.length - 1];
  const canAffordMaxBet = balanceCents >= maxBet * denominationValueCents;
  const canAffordBlackjackBet =
    balanceCents >= activeBlackjackBet * denominationValueCents;
  const canAffordBlackjackMaxBet =
    balanceCents >= BLACKJACK_RULES.maxBet * denominationValueCents;
  const playCreditsText =
    balanceCents < denominationValueCents
      ? "INSERT CREDITS"
      : `PLAY ${maxBet} CREDITS`;

  useEffect(() => {
    document.documentElement.classList.toggle(
      "sw-active",
      isShockwaveModeActive,
    );

    return () => {
      document.documentElement.classList.remove("sw-active");
    };
  }, [isShockwaveModeActive]);

  useEffect(
    () => () => {
      if (dealTimeoutRef.current !== null) {
        window.clearTimeout(dealTimeoutRef.current);
      }
      if (blackjackTimeoutRef.current !== null) {
        window.clearTimeout(blackjackTimeoutRef.current);
      }
      if (payoutAnimationFrameRef.current !== null) {
        cancelAnimationFrame(payoutAnimationFrameRef.current);
      }
      finishPayoutCountUpRef.current = null;
      if (resetConfirmationTimeoutRef.current !== null) {
        window.clearTimeout(resetConfirmationTimeoutRef.current);
      }
      soundManager.stopLoop();
    },
    [],
  );

  useEffect(() => {
    void soundManager.preload();
    const handleButtonClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const button = event.target.closest("button");
      if (!button || button.disabled) return;

      soundManager.unlock();
      soundManager.play("click");
    };

    document.addEventListener("click", handleButtonClick);
    return () => document.removeEventListener("click", handleButtonClick);
  }, []);

  useEffect(() => {
    try {
      saveBalanceCents(window.localStorage, balanceCents);
    } catch (error) {
      console.error("Unable to save the bank balance.", error);
    }
  }, [balanceCents]);

  useEffect(() => {
    try {
      saveDenomination(window.localStorage, denomination);
    } catch (error) {
      console.error("Unable to save the selected denomination.", error);
    }
  }, [denomination]);

  useEffect(() => {
    try {
      saveSelectedGame(window.localStorage, selectedGameId);
    } catch (error) {
      console.error("Unable to save the selected game.", error);
    }
  }, [selectedGameId]);

  useEffect(() => {
    soundManager.setVolume(soundVolume);
    try {
      saveSoundVolume(window.localStorage, soundVolume);
    } catch (error) {
      console.error("Unable to save the sound volume.", error);
    }
  }, [soundVolume]);

  function changeBet(amount: BetAmount) {
    if (
      gameState !== GAME_STATES.Game_Over ||
      isRoundActive ||
      isDrawing ||
      isBetting ||
      isCountingPayout
    ) {
      return;
    }

    if (isShockwaveModeActive && amount !== shockwaveMaxBet) return;

    if (isBlackjackSelected && currentBet !== amount) {
      setBlackjackRound(createEmptyBlackjackRound());
      dispatch(setWinCredits(0));
    }
    dispatch(setCurrentBet(amount));
    setActiveBetColumn(amount);
  }

  function changeBlackjackBet(amount: number) {
    if (isRoundActive) return;
    if (!isValidBlackjackBet(amount)) {
      console.error("Invalid Blackjack bet; ignoring the bet change.", amount);
      return;
    }
    if (blackjackBet !== amount) {
      setBlackjackRound(createEmptyBlackjackRound());
      dispatch(setWinCredits(0));
    }
    setBlackjackBet(amount);
  }

  function toggleCreditsMode() {
    setIsCreditsMode((previous) => !previous);
  }

  function handleResetBalance() {
    if (isRoundActive) return;

    if (!isResetConfirmationActive) {
      setIsResetConfirmationActive(true);
      resetConfirmationTimeoutRef.current = window.setTimeout(() => {
        setIsResetConfirmationActive(false);
        resetConfirmationTimeoutRef.current = null;
      }, RESET_CONFIRMATION_TIMEOUT_MS);
      return;
    }

    if (resetConfirmationTimeoutRef.current !== null) {
      window.clearTimeout(resetConfirmationTimeoutRef.current);
      resetConfirmationTimeoutRef.current = null;
    }
    setIsResetConfirmationActive(false);
    soundManager.play("creditIn");
    dispatch(setBalanceCents(STARTING_BALANCE_CENTS));
    dispatch(setDisplayBalanceCents(STARTING_BALANCE_CENTS));
  }

  function showCards(
    cards: INITIAL_HAND_STATE_TYPE,
    onComplete: (finalCards: INITIAL_HAND_STATE_TYPE) => void,
    initialRevealDelayMs = 0,
  ) {
    const hiddenCards = cards.map((card) =>
      card.isHeld ? { ...card } : { cardId: null, isHeld: false },
    );
    const cardsToReveal = cards.flatMap((card, index) =>
      card.isHeld ? [] : [index],
    );

    dispatch(setHandState(hiddenCards));
    setIsDrawing(true);

    let revealIndex = 0;
    const revealNext = () => {
      const cardIndex = cardsToReveal[revealIndex];
      if (cardIndex === undefined) {
        dealTimeoutRef.current = null;
        setIsDrawing(false);
        onComplete(cards);
        return;
      }

      soundManager.play("click");
      dispatch(
        revealCard({ position: cardIndex, card: { ...cards[cardIndex] } }),
      );
      revealIndex += 1;
      dealTimeoutRef.current = window.setTimeout(
        revealNext,
        DEAL_CARD_DELAY_MS,
      );
    };

    if (initialRevealDelayMs > 0) {
      dealTimeoutRef.current = window.setTimeout(
        revealNext,
        initialRevealDelayMs,
      );
    } else {
      revealNext();
    }
  }

  function getPayoutsFor(game: GameDefinition): GamePayoutTable {
    return game.id === "shockwave-poker" && isShockwaveModeActive
      ? SHOCKWAVE_MODE_PAYOUTS_PER_BET
      : game.payoutsPerBet;
  }

  const gamePaytableObj: GameDefinition = {
    ...selectedGame,
    payoutsPerBet: getPayoutsFor(selectedGame),
  };

  function getHandResult(
    cards: INITIAL_HAND_STATE_TYPE,
    bet: BetAmount = currentBet,
    game: GameDefinition = selectedGame,
  ): HandResult | null {
    const cardIds = cards.flatMap((card) =>
      card.cardId === null ? [] : [card.cardId],
    );
    if (cardIds.length !== INITIAL_HAND_STATE.length) return null;

    const rank = game.evaluateHand(cardIds);
    const payoutCredits = getPayoutsFor(game)[bet][rank];

    return payoutCredits === undefined
      ? null
      : {
          rank,
          title: game.handNames[rank],
          payoutCredits,
        };
  }

  function recordHandTrace(
    phase: HandTrace["phase"],
    cards: INITIAL_HAND_STATE_TYPE,
    game: GameDefinition,
    result: HandResult | null,
  ) {
    if (!isHandTraceEnabled) return;

    const cardIds = cards.flatMap((card) =>
      card.cardId === null ? [] : [card.cardId],
    );
    if (cardIds.length !== INITIAL_HAND_STATE.length) return;

    setHandTrace({
      phase,
      gameId: game.id,
      cardIds,
      rank: game.evaluateHand(cardIds),
      payoutCredits: result?.payoutCredits ?? 0,
    });
  }

  function endShockwaveMode() {
    dispatch(setIsShockwaveModeActive(false));
    dispatch(setShockwaveGamesRemaining(0));
    dispatch(setShockwaveMaxBet(0));
  }

  function evaluateAndPayHand(
    cards: INITIAL_HAND_STATE_TYPE,
    phase: HandTrace["phase"],
    bet: BetAmount = currentBet,
    game: GameDefinition = selectedGame,
  ) {
    const result = getHandResult(cards, bet, game);
    recordHandTrace(phase, cards, game, result);
    const payoutCents = (result?.payoutCredits ?? 0) * denominationValueCents;

    trackGamePayout(game.id, payoutCents);
    dispatch(setHandResult(result));
    dispatch(adjustBalanceCents(payoutCents));
    dispatch(setGameState(GAME_STATES.Game_Over));
    countUpPayout(result?.payoutCredits ?? 0, payoutCents);

    // START SHOCKWAVE LOGIC
    // Handle Shockwave + Super Shockwave modes
    if (game.id === "shockwave-poker") {
      const isQuads = result?.rank === H.FOUR_OF_A_KIND;

      if (isQuads && !isShockwaveModeActive) {
        dispatch(setIsShockwaveModeActive(true));
        dispatch(setShockwaveGamesRemaining(10));
        dispatch(setShockwaveMaxBet(bet));
      } else if (
        isShockwaveModeActive &&
        (isQuads || shockwaveGamesRemaining <= 0)
      ) {
        endShockwaveMode();
      }
    }
    // END SHOCKWAVE LOGIC
  }

  function trackGameHandStarted(gameId: SelectedGameId, wageredCents: number) {
    try {
      recordGameHandStarted(window.localStorage, gameId, wageredCents);
    } catch (error) {
      console.error("Unable to record the started game hand.", error);
    }
  }

  function trackGameWager(gameId: SelectedGameId, wageredCents: number) {
    try {
      recordGameWager(window.localStorage, gameId, wageredCents);
    } catch (error) {
      console.error("Unable to record the game wager.", error);
    }
  }

  function trackGamePayout(gameId: SelectedGameId, paidOutCents: number) {
    try {
      recordGamePayout(window.localStorage, gameId, paidOutCents);
    } catch (error) {
      console.error("Unable to record the game payout.", error);
    }
  }

  function countUpPayout(payoutCredits: number, payoutCents: number) {
    if (
      !Number.isSafeInteger(payoutCredits) ||
      payoutCredits < 0 ||
      !Number.isSafeInteger(payoutCents) ||
      payoutCents < 0
    ) {
      console.error("Invalid payout amount; refusing to count up.", {
        payoutCredits,
        payoutCents,
      });
      dispatch(setWinCredits(0));
      finishPayoutCountUpRef.current = null;
      setIsCountingPayout(false);
      return;
    }
    if (payoutCents === 0) {
      dispatch(setWinCredits(0));
      finishPayoutCountUpRef.current = null;
      setIsCountingPayout(false);
      return;
    }

    const startingBalanceCents = displayBalanceRef.current;
    const startTime = performance.now();
    const finishCountUp = (returnToGameOver: boolean) => {
      if (payoutAnimationFrameRef.current !== null) {
        cancelAnimationFrame(payoutAnimationFrameRef.current);
      }
      payoutAnimationFrameRef.current = null;
      finishPayoutCountUpRef.current = null;
      soundManager.stopLoop();
      displayBalanceRef.current = startingBalanceCents + payoutCents;
      dispatch(setDisplayBalanceCents(displayBalanceRef.current));
      dispatch(setWinCredits(payoutCredits));
      if (returnToGameOver) {
        dispatch(setGameState(GAME_STATES.Game_Over));
      }
      setIsCountingPayout(false);
    };
    finishPayoutCountUpRef.current = () => finishCountUp(true);
    setIsCountingPayout(true);
    soundManager.playLoop();

    const countUp = (currentTime: number) => {
      const progress = getPayoutCountUpProgress(
        currentTime - startTime,
        payoutCredits,
      );
      const displayedBalance = Math.round(
        startingBalanceCents + payoutCents * progress,
      );
      displayBalanceRef.current = displayedBalance;
      dispatch(setDisplayBalanceCents(displayedBalance));
      dispatch(setWinCredits(Math.round(payoutCredits * progress)));

      if (progress < 1) {
        payoutAnimationFrameRef.current = requestAnimationFrame(countUp);
      } else {
        finishCountUp(false);
      }
    };

    payoutAnimationFrameRef.current = requestAnimationFrame(countUp);
  }

  function handleBlackjackDeal(bet: number = activeBlackjackBet) {
    if (!isBlackjackSelected || isRoundActive || isBetting) {
      if (!isValidBlackjackBet(bet)) {
        console.error("Invalid Blackjack wager; cancelling the deal.", bet);
      }
      return;
    }

    if (
      !isValidBlackjackBet(bet) ||
      !Number.isSafeInteger(denominationValueCents) ||
      denominationValueCents <= 0 ||
      !Number.isSafeInteger(balanceCents) ||
      !Number.isSafeInteger(displayBalanceRef.current)
    ) {
      console.error("Invalid credits or wager; cancelling the Blackjack deal.");
      return;
    }
    const wagerCostCents = bet * denominationValueCents;
    if (balanceCents < wagerCostCents) return;

    soundManager.unlock();
    const shuffledDeck = shuffle(CARDS);
    setIsPlayCreditsVisible(false);

    if (debugMode === "blackjack-max-hand") {
      const testDeal = dealBlackjackTestHands(shuffledDeck);
      const emptyRound: BlackjackRoundState = {
        ...createEmptyBlackjackRound(),
        dealerHoleCardHidden: true,
        playerHands: [
          {
            cardIds: [],
            wagerCredits: bet,
            wasSplit: false,
            splitAces: false,
            isFinished: true,
          },
        ],
      };
      const emptyPlayerHand = emptyRound.playerHands[0];
      if (emptyPlayerHand === undefined) {
        throw new Error("A Blackjack test deal requires a player hand.");
      }
      const completedRound: BlackjackRoundState = {
        ...emptyRound,
        dealerCardIds: testDeal.dealerCardIds,
        playerHands: [{ ...emptyPlayerHand, cardIds: testDeal.playerCardIds }],
      };
      const reveals: BlackjackCardReveal[] = [];
      for (let index = 0; index < testDeal.playerCardIds.length; index += 1) {
        const playerCard = testDeal.playerCardIds[index];
        const dealerCard = testDeal.dealerCardIds[index];
        if (playerCard === undefined || dealerCard === undefined) {
          throw new RangeError("A full Blackjack test deal requires 22 cards.");
        }
        reveals.push(
          { cardId: playerCard, isDealer: false, playerHandIndex: 0 },
          { cardId: dealerCard, isDealer: true },
        );
      }

      setBlackjackRound(emptyRound);
      revealBlackjackCards(reveals, () => {
        setBlackjackRound(completedRound);
      });
      return;
    }

    const deal = dealBlackjackOpeningHands(shuffledDeck);
    const startingRound: BlackjackRoundState = {
      phase: "playing",
      isRoundSettled: false,
      deck: shuffledDeck.slice(4),
      dealerCardIds: [],
      dealerHoleCardHidden: true,
      playerHands: [
        {
          cardIds: [],
          wagerCredits: bet,
          wasSplit: false,
          splitAces: false,
          isFinished: false,
        },
      ],
      activeHandIndex: 0,
    };
    const startingPlayerHand = startingRound.playerHands[0];
    if (startingPlayerHand === undefined) {
      throw new Error("A Blackjack deal requires a player hand.");
    }
    const dealtRound: BlackjackRoundState = {
      ...startingRound,
      dealerCardIds: deal.dealerCardIds,
      playerHands: [{ ...startingPlayerHand, cardIds: deal.playerCardIds }],
    };
    trackGameHandStarted(BLACKJACK_GAME_ID, wagerCostCents);
    dispatch(adjustBalanceCents(-wagerCostCents));
    const balanceAfterWager = displayBalanceRef.current - wagerCostCents;
    displayBalanceRef.current = balanceAfterWager;
    dispatch(setDisplayBalanceCents(balanceAfterWager));
    dispatch(setWinCredits(0));
    setBlackjackRound(startingRound);

    revealBlackjackCards(
      [
        {
          cardId: deal.playerCardIds[0],
          isDealer: false,
          playerHandIndex: 0,
        },
        { cardId: deal.dealerCardIds[0], isDealer: true },
        {
          cardId: deal.playerCardIds[1],
          isDealer: false,
          playerHandIndex: 0,
        },
        { cardId: deal.dealerCardIds[1], isDealer: true },
      ],
      () => {
        const dealtPlayerHand = dealtRound.playerHands[0];
        if (dealtPlayerHand === undefined) {
          throw new Error("The initial Blackjack hand was not created.");
        }
        const dealerHasBlackjack = isNaturalBlackjack(
          dealtRound.dealerCardIds,
          false,
        );
        const playerHasBlackjack = isNaturalBlackjack(
          dealtPlayerHand.cardIds,
          false,
        );
        if (dealerHasBlackjack || playerHasBlackjack) {
          finishBlackjackRound({
            ...dealtRound,
            dealerHoleCardHidden: false,
          });
        } else {
          setBlackjackRound(dealtRound);
        }
      },
    );
  }

  function revealBlackjackCards(
    reveals: readonly BlackjackCardReveal[],
    onComplete: () => void,
  ) {
    setIsBlackjackDrawing(true);
    let revealIndex = 0;
    const revealNext = () => {
      const reveal = reveals[revealIndex];
      if (reveal === undefined) {
        blackjackTimeoutRef.current = null;
        setIsBlackjackDrawing(false);
        onComplete();
        return;
      }

      soundManager.play("drawCard");
      setBlackjackRound((round) => {
        if (reveal.isDealer) {
          return {
            ...round,
            dealerCardIds: [...round.dealerCardIds, reveal.cardId],
          };
        }
        if (reveal.playerHandIndex === undefined) return round;

        const hand = round.playerHands[reveal.playerHandIndex];
        if (hand === undefined) {
          console.error("Cannot deal to a missing Blackjack hand.");
          return round;
        }

        return {
          ...round,
          playerHands: round.playerHands.map((playerHand, index) =>
            index === reveal.playerHandIndex
              ? {
                  ...playerHand,
                  cardIds: [...playerHand.cardIds, reveal.cardId],
                }
              : playerHand,
          ),
        };
      });
      revealIndex += 1;
      blackjackTimeoutRef.current = window.setTimeout(
        revealNext,
        DEAL_CARD_DELAY_MS,
      );
    };

    revealNext();
  }

  function finishBlackjackRound(round: BlackjackRoundState) {
    const payoutCredits = round.playerHands.reduce(
      (total, hand) =>
        total +
        getBlackjackHandPayoutCredits(
          hand.cardIds,
          round.dealerCardIds,
          hand.wagerCredits,
          hand.wasSplit,
        ),
      0,
    );
    const payoutCents = payoutCredits * denominationValueCents;
    trackGamePayout(BLACKJACK_GAME_ID, payoutCents);
    if (payoutCents > 0) {
      dispatch(adjustBalanceCents(payoutCents));
    }
    countUpPayout(payoutCredits, payoutCents);
    setBlackjackRound({
      ...round,
      phase: "idle",
      isRoundSettled: true,
      dealerHoleCardHidden: false,
      activeHandIndex: 0,
    });
  }

  function startBlackjackDealerTurn(round: BlackjackRoundState) {
    const deck = [...round.deck];
    const dealerCardIds = [...round.dealerCardIds];
    const reveals: BlackjackCardReveal[] = [];
    const allPlayerHandsBusted = round.playerHands.every(
      (hand) => getBlackjackHandValue(hand.cardIds).isBust,
    );

    if (!allPlayerHandsBusted) {
      while (shouldDealerHit(dealerCardIds)) {
        const cardId = deck.shift();
        if (cardId === undefined) {
          console.error("The Blackjack deck ran out before the dealer stood.");
          break;
        }
        dealerCardIds.push(cardId);
        reveals.push({ cardId, isDealer: true });
      }
    }

    const dealerRound: BlackjackRoundState = {
      ...round,
      phase: "dealer-turn",
      deck,
      dealerCardIds,
      dealerHoleCardHidden: false,
    };
    setBlackjackRound({
      ...round,
      phase: "dealer-turn",
      deck,
      dealerHoleCardHidden: false,
    });
    if (reveals.length === 0) {
      finishBlackjackRound(dealerRound);
      return;
    }
    revealBlackjackCards(reveals, () => finishBlackjackRound(dealerRound));
  }

  function advanceBlackjackHand(
    round: BlackjackRoundState,
    playerHands: BlackjackPlayerHand[],
    finishedHandIndex: number,
  ) {
    const nextHandIndex = playerHands.findIndex(
      (hand, index) => index > finishedHandIndex && !hand.isFinished,
    );
    if (nextHandIndex === -1) {
      startBlackjackDealerTurn({ ...round, playerHands });
      return;
    }
    setBlackjackRound({
      ...round,
      playerHands,
      activeHandIndex: nextHandIndex,
    });
  }

  function handleBlackjackHit() {
    const round = blackjackRound;
    const activeHand = round.playerHands[round.activeHandIndex];
    if (
      round.phase !== "playing" ||
      isBlackjackDrawing ||
      activeHand === undefined
    ) {
      return;
    }

    const cardId = round.deck[0];
    if (cardId === undefined) {
      console.error("The Blackjack deck ran out during the player turn.");
      return;
    }
    const roundAfterDraw = { ...round, deck: round.deck.slice(1) };
    setBlackjackRound(roundAfterDraw);
    revealBlackjackCards(
      [{ cardId, isDealer: false, playerHandIndex: round.activeHandIndex }],
      () => {
        const cardIds = [...activeHand.cardIds, cardId];
        const handValue = getBlackjackHandValue(cardIds);
        const updatedHand = {
          ...activeHand,
          cardIds,
          isFinished: handValue.isBust || handValue.total === 21,
        };
        const playerHands = round.playerHands.map((hand, index) =>
          index === round.activeHandIndex ? updatedHand : hand,
        );
        const updatedRound = { ...roundAfterDraw, playerHands };
        if (updatedHand.isFinished) {
          advanceBlackjackHand(
            updatedRound,
            playerHands,
            round.activeHandIndex,
          );
        } else {
          setBlackjackRound(updatedRound);
        }
      },
    );
  }

  function handleBlackjackStand() {
    const round = blackjackRound;
    const activeHand = round.playerHands[round.activeHandIndex];
    if (
      round.phase !== "playing" ||
      isBlackjackDrawing ||
      activeHand === undefined
    ) {
      return;
    }

    const playerHands = round.playerHands.map((hand, index) =>
      index === round.activeHandIndex ? { ...hand, isFinished: true } : hand,
    );
    advanceBlackjackHand(round, playerHands, round.activeHandIndex);
  }

  function handleBlackjackDouble() {
    const round = blackjackRound;
    const activeHand = round.playerHands[round.activeHandIndex];
    if (
      round.phase !== "playing" ||
      isBlackjackDrawing ||
      activeHand === undefined ||
      !canDoubleBlackjackHand(activeHand.cardIds, activeHand.wasSplit) ||
      balanceCents < activeHand.wagerCredits * denominationValueCents
    ) {
      return;
    }

    const cardId = round.deck[0];
    if (cardId === undefined) {
      console.error("The Blackjack deck ran out during a double.");
      return;
    }
    const addedWagerCents = activeHand.wagerCredits * denominationValueCents;
    trackGameWager(BLACKJACK_GAME_ID, addedWagerCents);
    dispatch(adjustBalanceCents(-addedWagerCents));
    const balanceAfterWager = displayBalanceRef.current - addedWagerCents;
    displayBalanceRef.current = balanceAfterWager;
    dispatch(setDisplayBalanceCents(balanceAfterWager));
    const doubledHand = {
      ...activeHand,
      wagerCredits: activeHand.wagerCredits * 2,
      isFinished: true,
    };
    const playerHands = round.playerHands.map((hand, index) =>
      index === round.activeHandIndex ? doubledHand : hand,
    );
    const roundAfterDouble = {
      ...round,
      deck: round.deck.slice(1),
      playerHands,
    };
    setBlackjackRound(roundAfterDouble);
    revealBlackjackCards(
      [{ cardId, isDealer: false, playerHandIndex: round.activeHandIndex }],
      () => {
        const updatedHand = {
          ...doubledHand,
          cardIds: [...activeHand.cardIds, cardId],
        };
        const updatedHands = playerHands.map((hand, index) =>
          index === round.activeHandIndex ? updatedHand : hand,
        );
        advanceBlackjackHand(
          { ...roundAfterDouble, playerHands: updatedHands },
          updatedHands,
          round.activeHandIndex,
        );
      },
    );
  }

  function handleBlackjackSplit() {
    const round = blackjackRound;
    const activeHand = round.playerHands[round.activeHandIndex];
    if (
      round.phase !== "playing" ||
      isBlackjackDrawing ||
      activeHand === undefined ||
      !canSplitBlackjackHand(
        activeHand.cardIds,
        round.playerHands.length,
        activeHand.wasSplit,
      ) ||
      balanceCents < activeHand.wagerCredits * denominationValueCents
    ) {
      return;
    }

    const [firstCardId, secondCardId] = activeHand.cardIds;
    const firstDraw = round.deck[0];
    const secondDraw = round.deck[1];
    if (
      firstCardId === undefined ||
      secondCardId === undefined ||
      firstDraw === undefined ||
      secondDraw === undefined
    ) {
      console.error("The Blackjack deck ran out during a split.");
      return;
    }

    const addedWagerCents = activeHand.wagerCredits * denominationValueCents;
    trackGameWager(BLACKJACK_GAME_ID, addedWagerCents);
    dispatch(adjustBalanceCents(-addedWagerCents));
    const balanceAfterWager = displayBalanceRef.current - addedWagerCents;
    displayBalanceRef.current = balanceAfterWager;
    dispatch(setDisplayBalanceCents(balanceAfterWager));
    const splitAces =
      getBlackjackHandValue([firstCardId]).total === 11 &&
      getBlackjackHandValue([secondCardId]).total === 11;
    const playerHands: BlackjackPlayerHand[] = [
      {
        ...activeHand,
        cardIds: [firstCardId],
        wasSplit: true,
        splitAces,
        isFinished: false,
      },
      {
        ...activeHand,
        cardIds: [secondCardId],
        wasSplit: true,
        splitAces,
        isFinished: false,
      },
    ];
    const roundAfterSplit = {
      ...round,
      deck: round.deck.slice(2),
      playerHands,
      activeHandIndex: 0,
    };
    setBlackjackRound(roundAfterSplit);
    revealBlackjackCards(
      [
        { cardId: firstDraw, isDealer: false, playerHandIndex: 0 },
        { cardId: secondDraw, isDealer: false, playerHandIndex: 1 },
      ],
      () => {
        const completedHands = playerHands.map((hand, index) => {
          const firstCardId = hand.cardIds[0];
          if (firstCardId === undefined) {
            throw new Error("A split Blackjack hand must contain a card.");
          }
          const cardIds = [firstCardId, index === 0 ? firstDraw : secondDraw];
          const handValue = getBlackjackHandValue(cardIds);
          return {
            ...hand,
            cardIds,
            isFinished:
              hand.splitAces || handValue.isBust || handValue.total === 21,
          };
        });
        const nextHandIndex = completedHands.findIndex(
          (hand) => !hand.isFinished,
        );
        if (nextHandIndex === -1) {
          startBlackjackDealerTurn({
            ...roundAfterSplit,
            playerHands: completedHands,
          });
        } else {
          setBlackjackRound({
            ...roundAfterSplit,
            playerHands: completedHands,
            activeHandIndex: nextHandIndex,
          });
        }
      },
    );
  }

  function handleDeal(
    betArg: BetAmount = currentBet,
    forceCountUpPaytable = false,
  ) {
    if (isBlackjackSelected) return;

    const bet: BetAmount =
      isShockwaveModeActive && shockwaveMaxBet > 0
        ? (shockwaveMaxBet as BetAmount)
        : betArg;

    const wagerCostCents = bet * denominationValueCents;
    if (
      gameState !== GAME_STATES.Game_Over ||
      isDrawing ||
      isBetting ||
      isCountingPayout ||
      balanceCents < wagerCostCents
    ) {
      return;
    }

    // Handle Shockwave games
    if (isShockwaveModeActive) {
      dispatch(
        setShockwaveGamesRemaining(Math.max(0, shockwaveGamesRemaining - 1)),
      );
    }

    let customDebugHand: number[] | null = null;
    if (isCustomHandDebug && selectedGame.playMode !== "pick-pairs") {
      try {
        const cards = debugParams.get("cards");
        if (cards === null) {
          throw new Error(
            "Add a cards query parameter, for example cards=[46,23,10,17,8].",
          );
        }
        customDebugHand = parseDebugHand(cards);
      } catch (error) {
        console.error("Unable to deal the custom debug hand.", error);
        return;
      }
    }

    setIsPlayCreditsVisible(false);

    const shouldCountUpPaytable =
      forceCountUpPaytable || lastDealtBetRef.current !== bet;
    lastDealtBetRef.current = bet;

    soundManager.unlock();

    dispatch(setCurrentBet(bet));

    const remainingBalanceCents = balanceCents - wagerCostCents;

    trackGameHandStarted(selectedGame.id, wagerCostCents);
    dispatch(adjustBalanceCents(-wagerCostCents));

    if (remainingBalanceCents === 0) {
      setIsCreditsMode(false);
    }

    dispatch(setDisplayBalanceCents(displayBalanceCents - wagerCostCents));
    dispatch(setWinCredits(0));
    dispatch(setHandResult(null));
    dispatch(setPickPairsRound(null));
    setHandTrace(null);
    setInitialBonusHand(null);
    dispatch(setGameState(GAME_STATES.Game_Over));
    dispatch(setHandState(INITIAL_HAND_STATE.map((card) => ({ ...card }))));

    setIsBetting(true);

    const dealCards = () => {
      setIsBetting(false);
      if (selectedGame.playMode === "pick-pairs") {
        const dealtCardIds = shuffle(CARDS).slice(0, 8);
        const dealtCards = dealtCardIds.map((cardId, index) => ({
          cardId,
          isHeld: [3, 4, 6, 7].includes(index),
        }));
        const dealtRound = createPickPairsRound(dealtCardIds);
        dispatch(setPickPairsRound(dealtRound));
        showCards(
          dealtCards,
          () => {
            const initialFaceUpCardIds = [
              ...dealtRound.baseCardIds,
              dealtRound.stacks.A[0],
              dealtRound.stacks.B[0],
            ];
            const result = getInitialHandResult(
              selectedGame,
              initialFaceUpCardIds,
              bet,
            );
            if (result && result.payoutCredits > 0) {
              soundManager.play("win");
            }
            dispatch(setHandResult(result));
            dispatch(setGameState(GAME_STATES.Awaiting_Stack_Selection));
          },
          DEAL_CARD_DELAY_MS,
        );
        return;
      }

      const dealtCardIds = customDebugHand
        ? customDebugHand
        : isRoyalFlushDebug
          ? ROYAL_FLUSH_DEBUG_HAND
          : isThreeOfAKindDebug
            ? THREE_OF_A_KIND_DEBUG_HAND
            : isFourOfAKindDebug
              ? FOUR_OF_A_KIND_DEBUG_HAND
              : isFourDeucesDebug
                ? FOUR_DEUCES_DEBUG_HAND
                : shuffle(CARDS).slice(0, INITIAL_HAND_STATE.length);
      const dealtCards = dealtCardIds.map((cardId) => ({
        cardId,
        isHeld:
          !customDebugHand &&
          (isRoyalFlushDebug ||
            isThreeOfAKindDebug ||
            isFourOfAKindDebug ||
            isFourDeucesDebug),
      }));

      showCards(dealtCards, () => {
        const dealtCardIds = dealtCards.map((card) => card.cardId);
        const result = getInitialHandResult(selectedGame, dealtCardIds, bet);
        const bonusResult = getInitialBonusResult(
          selectedGame,
          dealtCardIds,
          bet,
        );
        recordHandTrace("deal", dealtCards, selectedGame, result);
        if (bonusResult !== null) {
          const payoutCents =
            bonusResult.payoutCredits * denominationValueCents;
          setInitialBonusHand({
            gameId: selectedGame.id,
            rank: bonusResult.rank,
          });
          trackGamePayout(selectedGame.id, payoutCents);
          dispatch(adjustBalanceCents(payoutCents));
          countUpPayout(bonusResult.payoutCredits, payoutCents);
        }
        if ((result && result.payoutCredits > 0) || bonusResult !== null) {
          soundManager.play("win");
        }
        dispatch(setHandResult(result ?? bonusResult));
        dispatch(setGameState(GAME_STATES.Awaiting_Holds));
      });
    };

    const highlightBetColumn = (highlightedBet: BetAmount) => {
      setActiveBetColumn(highlightedBet);
      soundManager.play("bet");
      dealTimeoutRef.current = window.setTimeout(() => {
        if (highlightedBet === bet) {
          dealCards();
        } else {
          const nextBet =
            BETTING_OPTIONS[BETTING_OPTIONS.indexOf(highlightedBet) + 1];
          if (nextBet === undefined) {
            dealCards();
          } else {
            highlightBetColumn(nextBet);
          }
        }
      }, BET_COLUMN_DELAY_MS);
    };

    if (!shouldCountUpPaytable) {
      setActiveBetColumn(bet);
      dealCards();
      return;
    }

    setActiveBetColumn(null);
    highlightBetColumn(BETTING_OPTIONS[0]);
  }

  function handleDraw() {
    if (
      isBlackjackSelected ||
      gameState !== GAME_STATES.Awaiting_Holds ||
      isDrawing ||
      isCountingPayout
    ) {
      return;
    }

    soundManager.unlock();

    const dealtCardIds = new Set(
      handState.flatMap((card) => (card.cardId === null ? [] : [card.cardId])),
    );
    const replacementCards = shuffle(
      CARDS.filter((cardId) => !dealtCardIds.has(cardId)),
    );
    const finalHand = handState.map((card) =>
      card.isHeld
        ? { ...card }
        : { cardId: replacementCards.pop() ?? null, isHeld: false },
    );

    dispatch(setHandResult(null));
    dispatch(setWinCredits(0));
    showCards(finalHand, (drawnCards) => {
      evaluateAndPayHand(drawnCards, "draw");
    });
  }

  function handlePickPairsStack(stackId: PickPairsStackId) {
    if (
      isBlackjackSelected ||
      selectedGame.playMode !== "pick-pairs" ||
      gameState !== GAME_STATES.Awaiting_Stack_Selection ||
      isDrawing ||
      isBetting ||
      isCountingPayout ||
      pickPairsRound === null ||
      pickPairsRound.selectedStack !== null
    ) {
      return;
    }

    const finalCardIds = getPickPairsFinalCardIds(pickPairsRound, stackId);
    const finalHand = finalCardIds.map((cardId) => ({
      cardId,
      isHeld: false,
    }));
    const cardsToReveal = finalHand.map((card, index) => ({
      ...card,
      isHeld: index < pickPairsRound.baseCardIds.length,
    }));

    dispatch(setPickPairsRound({ ...pickPairsRound, selectedStack: stackId }));
    dispatch(setHandResult(null));
    dispatch(setWinCredits(0));
    showCards(cardsToReveal, () => {
      dispatch(setHandState(finalHand));
      evaluateAndPayHand(finalHand, "pick-a-pairs");
    });
  }

  function handleCardClick(positionIndex: number) {
    if (
      isBlackjackSelected ||
      gameState !== GAME_STATES.Awaiting_Holds ||
      isDrawing
    ) {
      return;
    }
    soundManager.play("click");
    dispatch(toggleCardHold(positionIndex));
  }

  function handleDenomClick() {
    if (activeModal === "gamekingmenu") {
      setIsGameKingDenomModalOpen(true);
      return;
    }

    setActiveModal("denomination");
  }

  function handleGameMenuClick() {
    setIsGameKingDenomModalOpen(false);
    setIsGameKingVolumeModalOpen(false);
    setActiveModal("gamekingmenu");
  }

  function handleGameKingMenuClose() {
    setIsGameKingDenomModalOpen(false);
    setIsGameKingVolumeModalOpen(false);
    setActiveModal(null);
  }

  function handleDenomModalClose() {
    if (activeModal === "gamekingmenu") {
      setIsGameKingDenomModalOpen(false);
    } else {
      setActiveModal(null);
    }
  }

  function handleVolumeClick() {
    if (activeModal === "gamekingmenu") {
      setIsGameKingVolumeModalOpen(true);
      return;
    }

    setActiveModal("volume");
  }

  function handleVolumeModalClose() {
    if (activeModal === "gamekingmenu") {
      setIsGameKingVolumeModalOpen(false);
    } else {
      setActiveModal(null);
    }
  }

  function handleSoundVolumeChange(volume: number) {
    setSoundVolume(volume);
    soundManager.unlock();
    soundManager.setVolume(volume);
    soundManager.play("click");
  }

  function handleGameSelect(gameId: SelectedGameId) {
    if (isRoundActive) return;

    if (gameId === BLACKJACK_GAME_ID) {
      setBlackjackBet(
        isValidBlackjackBet(currentBet) ? currentBet : BLACKJACK_RULES.minBet,
      );
    }
    setIsGameKingDenomModalOpen(false);
    setIsGameKingVolumeModalOpen(false);
    setIsPlayCreditsVisible(false);
    dispatch(setSelectedGameId(gameId));
    setInitialBonusHand(null);
    dispatch(setHandResult(null));
    dispatch(setPickPairsRound(null));
    setHandTrace(null);
    dispatch(setWinCredits(0));
    dispatch(setGameState(GAME_STATES.Game_Over));
    dispatch(setHandState(INITIAL_HAND_STATE.map((card) => ({ ...card }))));
    setActiveBetColumn(currentBet);
    setActiveModal(null);
  }

  function handleDenominationChange(nextDenomination: Denomination) {
    if (isRoundActive) return;
    dispatch(setDenomination(nextDenomination));
  }

  const isBlackjackRoundActive =
    isBlackjackSelected &&
    (blackjackRound.phase !== "idle" || isBlackjackDrawing);
  const isRoundActive =
    isBlackjackRoundActive ||
    gameState === GAME_STATES.Awaiting_Holds ||
    gameState === GAME_STATES.Awaiting_Stack_Selection ||
    isDrawing ||
    isBetting ||
    isCountingPayout;

  useEffect(() => {
    if (gameState !== GAME_STATES.Game_Over || isRoundActive) {
      return;
    }

    let timeoutId: number;
    function showPlayCredits() {
      setIsPlayCreditsVisible(true);
      timeoutId = window.setTimeout(hidePlayCredits, PLAY_CREDITS_VISIBLE_MS);
    }
    function hidePlayCredits() {
      setIsPlayCreditsVisible(false);
      timeoutId = window.setTimeout(showPlayCredits, PLAY_CREDITS_HIDDEN_MS);
    }

    timeoutId = window.setTimeout(
      showPlayCredits,
      PLAY_CREDITS_INITIAL_DELAY_MS,
    );
    return () => window.clearTimeout(timeoutId);
  }, [gameState, isRoundActive]);

  const activeBlackjackHand =
    blackjackRound.playerHands[blackjackRound.activeHandIndex];
  const canBlackjackSplit =
    isBlackjackSelected &&
    blackjackRound.phase === "playing" &&
    !isBlackjackDrawing &&
    activeBlackjackHand !== undefined &&
    canSplitBlackjackHand(
      activeBlackjackHand.cardIds,
      blackjackRound.playerHands.length,
      activeBlackjackHand.wasSplit,
    ) &&
    balanceCents >= activeBlackjackHand.wagerCredits * denominationValueCents;
  const canBlackjackDouble =
    isBlackjackSelected &&
    blackjackRound.phase === "playing" &&
    !isBlackjackDrawing &&
    activeBlackjackHand !== undefined &&
    canDoubleBlackjackHand(
      activeBlackjackHand.cardIds,
      activeBlackjackHand.wasSplit,
    ) &&
    balanceCents >= activeBlackjackHand.wagerCredits * denominationValueCents;
  const blackjackBetUpAction = isBlackjackSelected
    ? {
        label: blackjackRound.phase === "idle" ? "BET UP" : "SPLIT",
        disabled:
          blackjackRound.phase === "idle"
            ? isRoundActive ||
              isBetting ||
              activeBlackjackBet >= BLACKJACK_RULES.maxBet ||
              balanceCents < (activeBlackjackBet + 1) * denominationValueCents
            : !canBlackjackSplit,
        onActivate:
          blackjackRound.phase === "playing"
            ? handleBlackjackSplit
            : () => {
                const nextBet = Math.min(
                  activeBlackjackBet + 1,
                  BLACKJACK_RULES.maxBet,
                );
                changeBlackjackBet(nextBet);
                if (nextBet === BLACKJACK_RULES.maxBet) {
                  handleBlackjackDeal(nextBet);
                }
              },
      }
    : undefined;
  const blackjackMenuAction = isBlackjackSelected
    ? {
        label: blackjackRound.phase === "idle" ? "MENU" : "STAND",
        disabled:
          blackjackRound.phase === "playing"
            ? isBlackjackDrawing
            : blackjackRound.phase === "dealer-turn" || isBlackjackDrawing,
        onActivate:
          blackjackRound.phase === "playing"
            ? handleBlackjackStand
            : handleGameMenuClick,
      }
    : undefined;
  const blackjackBetMaxAction = isBlackjackSelected
    ? {
        label: blackjackRound.phase === "idle" ? "BET MAX" : "DOUBLE",
        disabled:
          blackjackRound.phase === "idle"
            ? isRoundActive || !canAffordBlackjackMaxBet
            : !canBlackjackDouble,
        onActivate:
          blackjackRound.phase === "playing"
            ? handleBlackjackDouble
            : () => {
                changeBlackjackBet(BLACKJACK_RULES.maxBet);
                handleBlackjackDeal(BLACKJACK_RULES.maxBet);
              },
      }
    : undefined;
  const canDraw =
    !isBlackjackSelected && gameState === GAME_STATES.Awaiting_Holds;
  const canAffordPrimaryBet = isBlackjackSelected
    ? canAffordBlackjackBet
    : canAffordBet;
  const primaryAction: PrimaryControlAction = {
    label: isBlackjackSelected
      ? blackjackRound.phase === "playing"
        ? "HIT"
        : "DEAL"
      : canDraw
        ? "DRAW"
        : "DEAL",
    disabled: isBlackjackSelected
      ? blackjackRound.phase === "playing"
        ? isBlackjackDrawing
        : blackjackRound.phase === "dealer-turn" ||
          (!isCountingPayout && (isRoundActive || !canAffordBlackjackBet))
      : isDrawing ||
        (isCountingPayout
          ? false
          : canDraw
            ? false
            : !canAffordBet || isRoundActive),
    isFlashing:
      !isRoundActive &&
      (isBlackjackSelected || !canDraw) &&
      canAffordPrimaryBet,
    onActivate: isCountingPayout
      ? () => finishPayoutCountUpRef.current?.()
      : isBlackjackSelected
        ? blackjackRound.phase === "playing"
          ? handleBlackjackHit
          : () => handleBlackjackDeal()
        : canDraw
          ? handleDraw
          : () => handleDeal(),
  };

  return (
    <GameShell
      className={isBlackjackSelected ? "main-container--blackjack" : undefined}
      overlays={
        <>
          {activeModal === "game-selection" && (
            <GameMenu
              selectedGameId={selectedGameId}
              onClose={() => setActiveModal(null)}
              onGameSelect={handleGameSelect}
            />
          )}
          {activeModal === "gamekingmenu" && (
            <GameKingMenu
              displayBalanceCents={displayBalanceCents}
              selectedDenomination={denomination}
              selectedGameId={selectedGameId}
              gameOptions={GAME_MENU_OPTIONS}
              onClose={handleGameKingMenuClose}
              onDenomClick={handleDenomClick}
              onGameSelect={handleGameSelect}
            />
          )}
          {(activeModal === "denomination" ||
            (activeModal === "gamekingmenu" && isGameKingDenomModalOpen)) && (
            <DenomModal
              selectedDenomination={denomination}
              onClose={handleDenomModalClose}
              onDenominationChange={handleDenominationChange}
            />
          )}
          {(activeModal === "volume" ||
            (activeModal === "gamekingmenu" && isGameKingVolumeModalOpen)) && (
            <VolumeModal
              volume={soundVolume}
              onClose={handleVolumeModalClose}
              onVolumeChange={handleSoundVolumeChange}
            />
          )}
        </>
      }
      gameArea={
        isBlackjackSelected ? (
          <BlackjackTable
            dealerCardIds={blackjackRound.dealerCardIds}
            dealerHoleCardHidden={blackjackRound.dealerHoleCardHidden}
            activePlayerHandIndex={
              blackjackRound.phase === "playing"
                ? blackjackRound.activeHandIndex
                : null
            }
            isRoundSettled={blackjackRound.isRoundSettled}
            showOutcomeOverlays={
              blackjackRound.phase !== "idle" || blackjackRound.isRoundSettled
            }
            playerHands={blackjackRound.playerHands}
          />
        ) : (
          <>
            <Paytable
              game={gamePaytableObj}
              activeBet={activeBetColumn}
              winningHand={handResult?.rank ?? null}
              bonusWinningHand={
                initialBonusHand?.gameId === selectedGame.id
                  ? initialBonusHand.rank
                  : null
              }
            />
            {selectedGameId === "shockwave-poker" && (
              <ShockwavePokerShell gameId={selectedGameId} />
            )}
            <HandTitle gameState={gameState} title={handResult?.title ?? ""} />
            {selectedGame.playMode === "pick-pairs" ? (
              <PickPairsHand
                canChooseStack={
                  gameState === GAME_STATES.Awaiting_Stack_Selection &&
                  !isDrawing &&
                  !isBetting &&
                  !isCountingPayout
                }
                game={selectedGame}
                revealedCardPositions={
                  new Set(
                    handState.flatMap((card, index) =>
                      card.cardId !== null && !card.isHeld ? [index] : [],
                    ),
                  )
                }
                round={pickPairsRound}
                showPlayCredits={isPlayCreditsVisible}
                playCreditsText={playCreditsText}
                onChooseStack={handlePickPairsStack}
              />
            ) : (
              <InteractiveHand
                gameState={gameState}
                handState={[handState]}
                isDrawing={isDrawing}
                game={selectedGame}
                showPlayCredits={isPlayCreditsVisible}
                playCreditsText={playCreditsText}
                onCardClick={handleCardClick}
              />
            )}
            {isHandTraceEnabled && (
              <div className="hand-trace" aria-live="polite">
                {handTrace ? (
                  <>
                    <div>
                      {handTrace.phase.toUpperCase()} / {handTrace.gameId}
                    </div>
                    <div>Evaluated IDs: {handTrace.cardIds.join(", ")}</div>
                    <div>
                      Rank: {handTrace.rank} /{" "}
                      {GAMES[handTrace.gameId].handNames[handTrace.rank] ??
                        handTrace.rank}{" "}
                      / payout: {handTrace.payoutCredits}
                    </div>
                    <div>
                      Evaluated assets:{" "}
                      {handTrace.cardIds
                        .map((cardId) =>
                          GAMES[handTrace.gameId]
                            .getCardAsset(cardId)
                            .src.split("/")
                            .pop(),
                        )
                        .join(", ")}
                    </div>
                  </>
                ) : (
                  <div>
                    Hand trace enabled. Deal a hand to capture the evaluation.
                  </div>
                )}
                <div>
                  Visible IDs:{" "}
                  {handState.map((card) => card.cardId ?? "back").join(", ")}
                </div>
                <div>
                  Visible assets:{" "}
                  {handState
                    .map((card) =>
                      card.cardId === null
                        ? "back-v2.png"
                        : selectedGame
                            .getCardAsset(card.cardId)
                            .src.split("/")
                            .pop(),
                    )
                    .join(", ")}
                </div>
              </div>
            )}
          </>
        )
      }
      meters={
        <div id="meters">
          <WinMeter winCredits={winCredits} />
          <CreditMeter
            creditsMode={isCreditsMode}
            balanceCents={displayBalanceCents}
            denominationValueCents={denominationValueCents}
            onModeChange={toggleCreditsMode}
          />
        </div>
      }
      controls={
        <Controls
          currentBet={currentBet}
          betDisplay={isBlackjackSelected ? activeBlackjackBet : undefined}
          denomination={denomination}
          canBetMax={canAffordMaxBet}
          isRoundActive={isRoundActive}
          isBetting={isBetting}
          isResetConfirmationActive={isResetConfirmationActive}
          gameName={isBlackjackSelected ? "BLACKJACK" : selectedGame.name}
          primaryAction={primaryAction}
          betUpAction={blackjackBetUpAction}
          menuAction={blackjackMenuAction}
          betMaxAction={blackjackBetMaxAction}
          onBetChange={changeBet}
          onBetMax={(maxBet) => {
            changeBet(maxBet);
            if (!isBlackjackSelected) handleDeal(maxBet, true);
          }}
          onDenomClick={handleDenomClick}
          onMenuClick={handleGameMenuClick}
          onVolumeClick={handleVolumeClick}
          onResetBalance={handleResetBalance}
        />
      }
    />
  );
}

export default Main;
