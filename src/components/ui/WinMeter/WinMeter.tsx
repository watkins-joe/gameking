import "./WinMeter.scss";

interface WinMeterProps {
  winCredits: number;
}

function WinMeter({ winCredits }: WinMeterProps) {
  const hasWin = winCredits > 0;
  const displayText = `WIN ${hasWin ? Math.floor(winCredits) : ""}`;

  return (
    <div
      className={`win-meter credit-meter${hasWin ? " is-visible" : ""}`}
      data-text={displayText}
      aria-live="polite"
      aria-hidden={!hasWin}
    >
      {displayText}
    </div>
  );
}

export default WinMeter;
