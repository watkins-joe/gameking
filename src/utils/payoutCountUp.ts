const COUNT_UP_TIERS = [
  { upTo: 249, creditsPerSecond: 20 },
  { upTo: 499, creditsPerSecond: 30 },
  { upTo: 999, creditsPerSecond: 40 },
  { upTo: 1_999, creditsPerSecond: 80 },
  { upTo: Infinity, creditsPerSecond: 160 },
] as const;

const MAX_LARGE_WIN_DURATION_MS = 60_000;

export function getPayoutCountUpProgress(
  elapsedMs: number,
  totalCredits: number,
): number {
  if (!Number.isFinite(totalCredits) || totalCredits < 0) {
    throw new RangeError("Payout credits must be a finite nonnegative number.");
  }
  if (totalCredits <= 0) return 1;

  const creditsPerSecond =
    COUNT_UP_TIERS.find((tier) => totalCredits <= tier.upTo)
      ?.creditsPerSecond;
  if (creditsPerSecond === undefined) {
    throw new RangeError("Unable to determine the payout count-up rate.");
  }

  const durationMs = Math.min(
    (totalCredits / creditsPerSecond) * 1000,
    totalCredits >= 2_000 ? MAX_LARGE_WIN_DURATION_MS : Infinity,
  );
  return Math.min(1, Math.max(0, elapsedMs / durationMs));
}
