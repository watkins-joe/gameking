import { useLayoutEffect, useRef } from "react";
import { GAME_STATES, type GameState } from "../../../config/gameConfig";
import "./HandTitle.scss";

interface HandTitleProps {
  gameState: GameState;
  title: string; // HAND_TITLE
}

function HandTitle({ gameState, title }: HandTitleProps) {
  const titleContainerRef = useRef<HTMLDivElement>(null);
  const titleTextRef = useRef<HTMLSpanElement>(null);
  const isInitialWin =
    (gameState === GAME_STATES.Awaiting_Holds ||
      gameState === GAME_STATES.Awaiting_Stack_Selection) &&
    title.length > 0;
  const isResolvedWin =
    gameState === GAME_STATES.Game_Over && title.length > 0;
  const isWinningHand = isInitialWin || isResolvedWin;

  useLayoutEffect(() => {
    if (!isWinningHand) return;

    const container = titleContainerRef.current;
    const text = titleTextRef.current;
    if (!container || !text) return;

    const fitTitle = () => {
      text.style.fontSize = "";
      const baseFontSize = Number.parseFloat(
        window.getComputedStyle(text).fontSize,
      );
      const availableWidth = container.clientWidth - 8;
      const textWidth = text.scrollWidth;
      if (availableWidth > 0 && textWidth > availableWidth) {
        text.style.fontSize = `${baseFontSize * (availableWidth / textWidth) * 0.98}px`;
      }
    };

    fitTitle();
    const observer = new ResizeObserver(fitTitle);
    observer.observe(container);
    return () => {
      observer.disconnect();
      text.style.fontSize = "";
    };
  }, [isWinningHand, title]);

  return (
    <div id="title" className="title" ref={titleContainerRef}>
      <span
        ref={titleTextRef}
        className={
          isInitialWin
            ? "initial-hand-rank hand-rank"
            : isResolvedWin
              ? "credit-meter hand-rank"
              : ""
        }
        data-text={isResolvedWin ? title.toUpperCase() : undefined}
      >
        {title.toUpperCase()}
      </span>
    </div>
  );
}

export default HandTitle;
