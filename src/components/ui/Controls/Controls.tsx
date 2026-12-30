import { useEffect } from "react";
import {
  BETTING_OPTIONS,
  DENOMINATIONS,
  type BetAmount,
  type Denomination,
} from "../../../config/gameConfig";
import { useMultiPressConfirm } from "../../../hooks/useMultiPressConfirm";
import { useAppSelector } from "../../../store/hooks";
import Button from "../Button/Button";
import "./Controls.scss";

export interface PrimaryControlAction {
  label: string;
  disabled: boolean;
  isFlashing: boolean;
  onActivate: () => void;
}

export interface ControlButtonAction {
  label: string;
  disabled: boolean;
  onActivate: () => void;
}

interface ControlsProps {
  currentBet: BetAmount;
  betDisplay?: number;
  denomination: Denomination;
  canBetMax: boolean;
  isRoundActive: boolean;
  isBetting: boolean;
  gameName: string;
  primaryAction: PrimaryControlAction;
  betUpAction?: ControlButtonAction;
  menuAction?: ControlButtonAction;
  betMaxAction?: ControlButtonAction;
  onBetChange: (bet: BetAmount) => void;
  onBetMax: (bet: BetAmount) => void;
  onResetBalance: () => void;
  onDenomClick: () => void;
  onMenuClick: () => void;
  onVolumeClick: () => void;
}

function Controls({
  currentBet,
  betDisplay,
  denomination,
  canBetMax,
  isRoundActive,
  isBetting,
  gameName,
  primaryAction,
  betUpAction,
  menuAction,
  betMaxAction,
  onBetChange,
  onBetMax,
  onDenomClick,
  onMenuClick,
  onVolumeClick,
  onResetBalance,
}: ControlsProps) {
  const { isShockwaveModeActive } = useAppSelector((state) => state.gameplay);
  const currentBetIndex = BETTING_OPTIONS.indexOf(currentBet);
  const canChangeBet = !isRoundActive && !isShockwaveModeActive;
  const betUpControl: ControlButtonAction = betUpAction ?? {
    label: "BET UP",
    disabled: !canChangeBet,
    onActivate: () => {
      const nextBet = BETTING_OPTIONS[currentBetIndex + 1];
      onBetChange(nextBet ?? 1);
    },
  };
  const menuControl: ControlButtonAction = menuAction ?? {
    label: " MENU",
    disabled: !canChangeBet,
    onActivate: onMenuClick,
  };
  const betMaxControl: ControlButtonAction = betMaxAction ?? {
    label: "BET MAX",
    disabled: !canChangeBet || !canBetMax,
    onActivate: () => {
      const maxBet = BETTING_OPTIONS[BETTING_OPTIONS.length - 1];
      onBetMax(maxBet);
    },
  };
  const reset = useMultiPressConfirm(onResetBalance);

  useEffect(() => {
    if (isRoundActive) reset.cancel();
  }, [isRoundActive, reset]);

  return (
    <>
      <div className="controls--container">
        <div className="controls--column">
          <Button
            disabled={betUpControl.disabled}
            text={betUpControl.label}
            onButtonClick={betUpControl.onActivate}
          />
          <Button
            disabled={menuControl.disabled || isBetting}
            text={menuControl.label}
            onButtonClick={menuControl.onActivate}
          />
        </div>
        <div className="controls--column">
          <div className="bet">BET {betDisplay ?? currentBet}</div>
          <div className="denom">
            <button
              aria-label="Change denomination"
              disabled={isRoundActive}
              onClick={onDenomClick}
              type="button"
            >
              <img
                alt={`${denomination} denomination`}
                src={`/assets/ui/denoms/${DENOMINATIONS[denomination].image}`}
              />
            </button>
          </div>
        </div>
        <div className="controls--column">
          <Button
            disabled={betMaxControl.disabled}
            text={betMaxControl.label}
            onButtonClick={betMaxControl.onActivate}
          />
          <Button
            disabled={isBetting || primaryAction.disabled}
            text={primaryAction.label}
            isFlashing={primaryAction.isFlashing}
            onButtonClick={primaryAction.onActivate}
          />
        </div>
      </div>
      <div className="game-info">
        <button
          aria-label="Reset balance by pressing five times"
          className={`game-name${reset.count > 0 ? " confirming" : ""}`}
          disabled={isRoundActive}
          onClick={reset.press}
          type="button"
        >
          {reset.count > 0
            ? `ARE YOU SURE? (${reset.count}/${reset.required})`
            : gameName}
        </button>
        <button
          aria-label="Open sound volume settings"
          className="game-status"
          onClick={onVolumeClick}
          type="button"
        >
          {!isRoundActive ? "GAME OVER" : ""}
        </button>
      </div>
    </>
  );
}

export default Controls;
