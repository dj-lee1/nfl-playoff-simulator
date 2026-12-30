"use client";

import { useTeamRecord } from "@/components/records";
import { TeamLogo } from "@/components/TeamLogo";
import type { MatchupView, SideView } from "@/lib/engine";
import { displaySides, matchupCaption, type SiteRole } from "@/lib/matchup";
import { getTeam } from "@/lib/teams";

interface MatchupCardProps {
  game: MatchupView;
  onPick: (gameId: string, abbr: string | null) => void;
  compact?: boolean;
}

function compactCaption(caption: string): string {
  if (caption.startsWith("Home: ")) return caption.slice("Home: ".length);
  if (caption === "Higher remaining seed hosts") return "Higher seed hosts";
  return caption;
}

function roleLabel(role: SiteRole): string | null {
  if (role === "home") return "Home";
  if (role === "away") return "Away";
  if (role === "neutral") return "Neutral";
  return null;
}

function SideRow({
  game,
  view,
  role,
  compact,
  onPick,
}: {
  game: MatchupView;
  view: SideView;
  role: SiteRole;
  compact: boolean;
  onPick: (gameId: string, abbr: string | null) => void;
}) {
  const selected = Boolean(view.abbr && game.winner === view.abbr);
  const eliminated = Boolean(game.winner && view.abbr && game.winner !== view.abbr);
  const site = roleLabel(role);
  const record = useTeamRecord(view.abbr ?? "BUF");

  if (!view.abbr) {
    return (
      <div
        className={`flex items-center gap-2 border-t border-line first:border-t-0 ${
          compact ? "min-h-11 px-2 py-1.5" : "min-h-14 gap-3 px-3 py-2.5"
        }`}
      >
        <span
          className={`flex shrink-0 items-center justify-center rounded-full bg-paper-2 text-xs text-muted ${
            compact ? "h-6 w-6" : "h-8 w-8"
          }`}
        >
          ·
        </span>
        <div className="min-w-0 flex-1">
          <p className={`truncate font-semibold text-muted ${compact ? "text-xs" : "text-sm"}`}>
            {view.pendingLabel ?? "Pending"}
          </p>
          {compact ? null : view.possibles.length > 0 ? (
            <p className="text-xs leading-4 text-muted">
              Possible: {view.possibles.map((team) => `#${team.seed} ${team.abbr}`).join(", ")}
            </p>
          ) : (
            <p className="text-xs text-muted">Waiting on earlier picks</p>
          )}
        </div>
      </div>
    );
  }

  const team = getTeam(view.abbr);
  const label = `${selected ? "Remove pick" : "Advance"} ${team.city} ${team.nickname}, seed ${view.seed}${
    site ? `, ${site.toLowerCase()}` : ""
  }`;

  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-label={label}
      disabled={!game.ready}
      onClick={() => onPick(game.id, selected ? null : view.abbr)}
      className={`flex w-full items-center border-t border-line text-left transition-colors disabled:cursor-default ${
        compact ? "min-h-11 gap-1.5 px-2 py-1.5" : "min-h-14 gap-3 px-3 py-2.5"
      } ${selected ? "bg-paper-2" : "bg-transparent hover:bg-paper-2/70"} ${
        eliminated ? "opacity-45" : "opacity-100"
      }`}
    >
      <TeamLogo abbr={team.abbr} size={compact ? 22 : 32} />
      <span
        className={`inline-flex shrink-0 items-center justify-center rounded-sm bg-paper-2 font-display ${
          compact ? "h-5 w-5 text-xs" : "h-6 w-6 text-sm"
        }`}
      >
        {view.seed}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline gap-1.5">
          <span className={`font-display leading-none tracking-wide ${compact ? "text-base" : "text-lg"}`}>
            {team.abbr}
          </span>
          {compact ? null : <span className="truncate text-sm text-muted">{team.nickname}</span>}
        </span>
      </span>
      <span className={`shrink-0 tabular-nums text-muted ${compact ? "text-[10px]" : "text-xs"}`}>
        {record}
      </span>
      {site ? (
        <span
          className={`shrink-0 text-right text-xs font-semibold tracking-wide ${
            compact ? "w-9" : "w-14"
          } ${role === "home" ? "text-[var(--host)]" : "text-muted"}`}
        >
          {site}
        </span>
      ) : (
        <span className={`shrink-0 ${compact ? "w-9" : "w-14"}`} />
      )}
    </button>
  );
}

export function MatchupCard({ game, onPick, compact = false }: MatchupCardProps) {
  const [top, bottom] = displaySides(game);
  const shiftKey = `${game.home.abbr ?? game.home.pendingLabel}-${game.away.abbr ?? game.away.pendingLabel}`;
  const caption = matchupCaption(game);

  return (
    <article
      key={shiftKey}
      className="reseed-shift overflow-hidden rounded-lg border border-line bg-card"
      aria-label={game.label}
    >
      <header
        className={`border-b border-line ${compact ? "px-2 py-1" : "flex items-center justify-between gap-2 px-3 py-2"}`}
      >
        <div className={compact ? "" : "contents"}>
          <p className="font-display text-[11px] tracking-[0.12em] text-muted uppercase">{game.label}</p>
          <p className={`text-[11px] leading-4 text-muted ${compact ? "mt-0.5" : "truncate text-right"}`}>
            {compact ? compactCaption(caption) : caption}
          </p>
        </div>
      </header>
      <SideRow game={game} view={top.view} role={top.role} compact={compact} onPick={onPick} />
      <SideRow game={game} view={bottom.view} role={bottom.role} compact={compact} onPick={onPick} />
    </article>
  );
}

export function ByeCard({ abbr, compact = false }: { abbr: string; compact?: boolean }) {
  const team = getTeam(abbr);
  const record = useTeamRecord(abbr);
  return (
    <article
      className="overflow-hidden rounded-lg border border-line bg-card"
      aria-label={`${team.nickname} first-round bye`}
    >
      <header
        className={`flex items-center justify-between border-b border-line ${
          compact ? "px-2 py-1" : "px-3 py-2"
        }`}
      >
        <p className="font-display text-[11px] tracking-[0.12em] text-muted uppercase">No. 1 seed</p>
        <p className="text-xs font-semibold tracking-wide text-[var(--host)]">Bye</p>
      </header>
      <div className={`flex items-center ${compact ? "min-h-11 gap-1.5 px-2 py-1.5" : "min-h-14 gap-3 px-3 py-2.5"}`}>
        <TeamLogo abbr={team.abbr} size={compact ? 22 : 32} />
        <span
          className={`inline-flex shrink-0 items-center justify-center rounded-sm bg-paper-2 font-display ${
            compact ? "h-5 w-5 text-xs" : "h-6 w-6 text-sm"
          }`}
        >
          1
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline gap-1.5">
            <span className={`font-display leading-none tracking-wide ${compact ? "text-base" : "text-lg"}`}>
              {team.abbr}
            </span>
            {compact ? null : <span className="truncate text-sm text-muted">{team.nickname}</span>}
          </span>
        </span>
        <span className={`tabular-nums text-muted ${compact ? "text-[10px]" : "text-xs"}`}>{record}</span>
      </div>
      {compact ? null : (
        <p className="border-t border-line px-3 py-2 text-xs text-muted">Advances to the Divisional Round</p>
      )}
    </article>
  );
}
