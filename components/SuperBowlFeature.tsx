"use client";

import { useTeamRecord } from "@/components/records";
import { TeamLogo } from "@/components/TeamLogo";
import type { MatchupView, SideView } from "@/lib/engine";
import { getTeam } from "@/lib/teams";

interface SuperBowlFeatureProps {
  game: MatchupView;
  scoreLabel: string | null;
  onPick: (gameId: string, abbr: string | null) => void;
  onOpenCeremony: () => void;
  variant?: "bar" | "column";
  headingId?: string;
}

function TeamPick({
  game,
  view,
  conference,
  compact,
  onPick,
}: {
  game: MatchupView;
  view: SideView;
  conference: "AFC" | "NFC";
  compact: boolean;
  onPick: (gameId: string, abbr: string | null) => void;
}) {
  const record = useTeamRecord(view.abbr ?? "BUF");
  if (!view.abbr) {
    return (
      <div
        className={`flex flex-1 flex-col items-center justify-center rounded-lg border border-dashed border-line bg-paper text-center ${
          compact ? "min-h-16 px-2 py-2" : "min-h-20 px-3 py-3"
        }`}
      >
        <p className="font-display text-xs tracking-[0.16em] text-muted uppercase">{conference}</p>
        <p className="mt-1 text-xs text-muted">{view.pendingLabel ?? "Champion pending"}</p>
      </div>
    );
  }

  const team = getTeam(view.abbr);
  const selected = game.winner === view.abbr;
  const eliminated = Boolean(game.winner && game.winner !== view.abbr);

  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-label={`${selected ? "Remove pick" : "Pick"} ${team.city} ${team.nickname} to win Super Bowl LXI`}
      disabled={!game.ready}
      onClick={() => onPick(game.id, selected ? null : view.abbr)}
      className={`flex flex-1 flex-col items-center justify-center rounded-lg border text-center transition-colors ${
        compact ? "min-h-16 px-2 py-2" : "min-h-20 px-3 py-3"
      } ${selected ? "border-ink bg-paper-2" : "border-line bg-paper hover:bg-paper-2"} ${
        eliminated ? "opacity-45" : "opacity-100"
      }`}
    >
      <TeamLogo abbr={team.abbr} size={compact ? 28 : 36} />
      <p className="mt-1 font-display text-lg leading-none tracking-wide">{team.abbr}</p>
      <p className="mt-0.5 truncate text-xs text-muted">
        {team.city} {team.nickname}
      </p>
      {compact ? null : (
        <p className="mt-0.5 text-[11px] tabular-nums text-muted">
          #{view.seed} · {record} · {conference}
        </p>
      )}
    </button>
  );
}

export function SuperBowlFeature({
  game,
  scoreLabel,
  onPick,
  onOpenCeremony,
  variant = "bar",
  headingId = "super-bowl-heading",
}: SuperBowlFeatureProps) {
  const column = variant === "column";

  return (
    <section
      aria-labelledby={headingId}
      className={`rounded-xl border border-line-strong bg-card ${column ? "p-2" : "p-3"}`}
    >
      <div className="mb-2">
        <p className="font-display text-[10px] tracking-[0.16em] text-muted uppercase">Neutral site</p>
        <h2 id={headingId} className="font-display text-xl leading-none tracking-wide">
          Super Bowl LXI
        </h2>
      </div>
      <div className={`grid items-stretch gap-2 ${column ? "grid-cols-1" : "grid-cols-[1fr_auto_1fr]"}`}>
        <TeamPick game={game} view={game.home} conference="AFC" compact={column} onPick={onPick} />
        <div className="flex items-center justify-center font-display text-sm tracking-[0.18em] text-muted">
          VS
        </div>
        <TeamPick game={game} view={game.away} conference="NFC" compact={column} onPick={onPick} />
      </div>
      {game.winner ? (
        <button
          type="button"
          className="btn btn-secondary mt-2 w-full"
          onClick={onOpenCeremony}
        >
          {scoreLabel ? `Prediction ${scoreLabel}` : "Add final score"}
        </button>
      ) : null}
    </section>
  );
}
