import {
  useEffect,
  useRef,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { GAME_STATES, type GameState } from "../../../config/gameConfig";
import type { GameDefinition } from "../../../config/games";
import type { INITIAL_HAND_STATE_TYPE } from "../../../config/hands";
import HoldSelectionGesture from "../../../utils/HoldSelectionGesture";
import PlayCredits from "../PlayCredits/PlayCredits";
import PlayingCard from "../PlayingCard/PlayingCard";
import "./InteractiveHand.scss";

interface InteractiveHandProps {
  gameState: GameState;
  handState: INITIAL_HAND_STATE_TYPE[];
  isDrawing: boolean;
  game: GameDefinition;
  showPlayCredits: boolean;
  playCreditsText: string;
  onCardClick: (positionIndex: number) => void;
}

function InteractiveHand({
  gameState,
  handState,
  isDrawing,
  game,
  showPlayCredits,
  playCreditsText,
  onCardClick,
}: InteractiveHandProps) {
  const holdGestureRef = useRef(new HoldSelectionGesture());

  useEffect(() => {
    function stopSelecting(event: PointerEvent) {
      holdGestureRef.current.end(event.pointerId);
    }

    window.addEventListener("pointerup", stopSelecting);
    window.addEventListener("pointercancel", stopSelecting);
    return () => {
      window.removeEventListener("pointerup", stopSelecting);
      window.removeEventListener("pointercancel", stopSelecting);
    };
  }, []);

  function selectCard(index: number) {
    if (gameState !== GAME_STATES.Awaiting_Holds || isDrawing) return;

    onCardClick(index);
  }

  function handleCardPointerDown(
    index: number,
    event: ReactPointerEvent<HTMLImageElement>,
  ) {
    if (
      !event.isPrimary ||
      (event.pointerType === "mouse" && event.button !== 0) ||
      gameState !== GAME_STATES.Awaiting_Holds ||
      isDrawing
    ) {
      return;
    }

    event.preventDefault();
    const cardIndex = holdGestureRef.current.begin(event.pointerId, index);
    selectCard(cardIndex);
  }

  function handleCardPointerEnter(
    index: number,
    event: ReactPointerEvent<HTMLImageElement>,
  ) {
    if (holdGestureRef.current.visit(event.pointerId, index) === null) {
      return;
    }

    selectCard(index);
  }

  return (
    <div
      className={`cards ${
        gameState === GAME_STATES.Awaiting_Holds ? "is-holding" : ""
      }`}
    >
      {handState[0].map((card, index) => {
        return (
          <PlayingCard
            cardId={card.cardId}
            game={game}
            isHeld={card.isHeld}
            key={index}
            onPointerDown={(event) => handleCardPointerDown(index, event)}
            onPointerEnter={(event) => handleCardPointerEnter(index, event)}
          />
        );
      })}
      {showPlayCredits && <PlayCredits text={playCreditsText} />}
    </div>
  );
}

export default InteractiveHand;
