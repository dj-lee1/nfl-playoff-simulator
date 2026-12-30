"use client";

import { useEffect, useId, useState } from "react";
import { TeamLogo } from "@/components/TeamLogo";
import type { Scenario } from "@/lib/engine";
import { buildBracket } from "@/lib/engine";
import { getTeam } from "@/lib/teams";

interface SuperBowlCeremonyProps {
  open: boolean;
  scenario: Scenario;
  shareState: "idle" | "copied" | "failed" | "shared";
  onClose: () => void;
  onSaveScore: (winnerScore: number, loserScore: number) => void;
  onShare: () => void;
}

export function SuperBowlCeremony({
  open,
  scenario,
  shareState,
  onClose,
  onSaveScore,
  onShare,
}: SuperBowlCeremonyProps) {
  const titleId = useId();
  const bracket = buildBracket(scenario);
  const winnerAbbr = scenario.picks.superBowl;
  const loserAbbr =
    winnerAbbr && bracket.superBowl.home.abbr === winnerAbbr
      ? bracket.superBowl.away.abbr
      : bracket.superBowl.home.abbr;

  const [winnerScore, setWinnerScore] = useState(
    scenario.superBowlScore ? String(scenario.superBowlScore.winner) : "",
  );
  const [loserScore, setLoserScore] = useState(
    scenario.superBowlScore ? String(scenario.superBowlScore.loser) : "",
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open || !winnerAbbr || !loserAbbr) return null;

  const winner = getTeam(winnerAbbr);
  const loser = getTeam(loserAbbr);

  function saveScore() {
    const win = Number(winnerScore);
    const lose = Number(loserScore);
    if (!Number.isInteger(win) || !Number.isInteger(lose) || win < 0 || lose < 0 || win > 99 || lose > 99) {
      setError("Enter whole-number scores from 0 to 99.");
      return;
    }
    if (win <= lose) {
      setError(`${winner.nickname} need more points than the ${loser.nickname}.`);
      return;
    }
    setError(null);
    onSaveScore(win, lose);
  }

  const shareLabel =
    shareState === "copied"
      ? "Link copied"
      : shareState === "shared"
        ? "Shared"
        : shareState === "failed"
          ? "Share failed"
          : "Share with friends";

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-3 sm:items-center">
      <button type="button" className="absolute inset-0 cursor-default" aria-label="Close ceremony" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative w-full max-w-lg rounded-xl border border-line bg-paper p-5 shadow-none sm:p-6"
      >
        <p className="font-display text-xs tracking-[0.18em] text-muted uppercase">Super Bowl LXI</p>
        <h2 id={titleId} className="mt-1 font-display text-3xl tracking-wide">
          Your champion
        </h2>
        <div className="mt-4 flex items-center gap-3">
          <TeamLogo abbr={winner.abbr} size={56} />
          <p className="text-base leading-6">
            You selected the {winner.city} {winner.nickname} to defeat the {loser.city} {loser.nickname}{" "}
            in Super Bowl LXI.
          </p>
        </div>

        <form
          className="mt-5"
          onSubmit={(event) => {
            event.preventDefault();
            saveScore();
          }}
        >
          <p className="text-sm font-semibold">What do you predict the final score will be?</p>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <label className="text-sm">
              <span className="mb-1 block text-muted">{winner.nickname}</span>
              <input
                inputMode="numeric"
                value={winnerScore}
                onChange={(event) => setWinnerScore(event.target.value)}
                className="min-h-12 w-full rounded-md border border-line bg-card px-3 text-lg tabular-nums"
                aria-label={`${winner.nickname} score`}
              />
            </label>
            <label className="text-sm">
              <span className="mb-1 block text-muted">{loser.nickname}</span>
              <input
                inputMode="numeric"
                value={loserScore}
                onChange={(event) => setLoserScore(event.target.value)}
                className="min-h-12 w-full rounded-md border border-line bg-card px-3 text-lg tabular-nums"
                aria-label={`${loser.nickname} score`}
              />
            </label>
          </div>
          {error ? <p className="mt-2 text-sm text-[var(--road)]">{error}</p> : null}
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="submit" className="btn btn-primary">
              Save prediction
            </button>
            <button type="button" className="btn btn-secondary" onClick={onShare}>
              {shareLabel}
            </button>
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Back to bracket
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
