import {
  BETTING_OPTIONS,
  DENOMINATIONS,
  type GameBetAmount,
  type Denomination,
} from "../../../config/gameConfig";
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
  currentBet: GameBetAmount;
  bettingOptions: readonly GameBetAmount[];
  betDisplay?: number;
  denomination: Denomination;
  canBetMax: boolean;
  isRoundActive: boolean;
  isBetting: boolean;
  isResetConfirmationActive: boolean;
  gameName: string;
  primaryAction: PrimaryControlAction;
  betUpAction?: ControlButtonAction;
  menuAction?: ControlButtonAction;
  betMaxAction?: ControlButtonAction;
  onBetChange: (bet: GameBetAmount) => void;
  onBetMax: (bet: GameBetAmount) => void;
  onResetBalance: () => void;
  onDenomClick: () => void;
  onMenuClick: () => void;
  onVolumeClick: () => void;
}

function Controls({
  currentBet,
  bettingOptions,
  betDisplay,
  denomination,
  canBetMax,
  isRoundActive,
  isBetting,
  isResetConfirmationActive,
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
  const currentBetIndex = bettingOptions.indexOf(currentBet);
  const canChangeBet = !isRoundActive;
  const betUpControl: ControlButtonAction = betUpAction ?? {
    label: "BET UP",
    disabled: !canChangeBet,
    onActivate: () => {
      const nextBet = bettingOptions[currentBetIndex + 1];
      onBetChange(nextBet ?? bettingOptions[0] ?? BETTING_OPTIONS[0]);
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
      const maxBet =
        bettingOptions[bettingOptions.length - 1] ?? BETTING_OPTIONS[0];
      onBetMax(maxBet);
    },
  };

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
          aria-label="Reset balance by clicking twice"
          className={`game-name${isResetConfirmationActive ? " confirming" : ""}`}
          disabled={isRoundActive}
          onClick={onResetBalance}
          type="button"
        >
          {isResetConfirmationActive ? "ARE YOU SURE?" : gameName}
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
