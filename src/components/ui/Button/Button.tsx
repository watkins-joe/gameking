import "./Button.scss";

interface ButtonProps {
  disabled: boolean;
  text: string;
  isFlashing?: boolean;
  onButtonClick: () => void;
}

function Button({
  disabled,
  text,
  isFlashing = false,
  onButtonClick,
}: ButtonProps) {
  return (
    <button
      className={`casino-button${isFlashing ? " casino-button--flashing" : ""}`}
      type="button"
      disabled={disabled}
      onClick={onButtonClick}
    >
      {!disabled && (
        <span className={isFlashing ? "casino-button__label--flashing" : ""}>
          {text}
        </span>
      )}
    </button>
  );
}

export default Button;
