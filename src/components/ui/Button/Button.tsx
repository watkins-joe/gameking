import "./Button.scss";

interface ButtonProps {
  disabled: boolean;
  visuallyDisabled?: boolean;
  text: string;
  isFlashing?: boolean;
  onButtonClick: () => void;
}

function Button({
  disabled,
  visuallyDisabled = false,
  text,
  isFlashing = false,
  onButtonClick,
}: ButtonProps) {
  return (
    <button
      className={`casino-button${isFlashing ? " casino-button--flashing" : ""}${visuallyDisabled ? " casino-button--disabled" : ""}`}
      type="button"
      disabled={disabled}
      aria-label={visuallyDisabled ? "Skip payout count-up" : undefined}
      onClick={onButtonClick}
    >
      {!disabled && !visuallyDisabled && (
        <span className={isFlashing ? "casino-button__label--flashing" : ""}>
          {text}
        </span>
      )}
    </button>
  );
}

export default Button;
