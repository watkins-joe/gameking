import "./PlayCredits.scss";

interface PlayCreditsProps {
  text: string;
}

function PlayCredits({ text }: PlayCreditsProps) {
  return (
    <div className="play-credits--container">
      <span
        className="play-credits--text credit-meter"
        data-text={text}
      >
        {text}
      </span>
    </div>
  );
}

export default PlayCredits;
