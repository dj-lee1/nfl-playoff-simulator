"use client";

import { useEffect, useMemo, useState } from "react";
import { TeamLogo } from "@/components/TeamLogo";
import { goalLabel, solveTeamPaths, type PathGoal, type TeamPath } from "@/lib/paths";
import {
  formatTeamRecord,
  gamesForWeek,
  isPlayoffImpactGame,
  recordsFromStandings,
  seedBoth,
  type GamePick,
  type GamePicks,
} from "@/lib/standings";
import { getTeam, isEliminated, teamLabel, TEAMS } from "@/lib/teams";

interface ScenariosModalProps {
  open: boolean;
  onClose: () => void;
  onApply: (picks: GamePicks) => void;
}

type Tab = "games" | "paths";

const GOALS: Array<{ id: string; label: string; goal: PathGoal }> = [
  { id: "playoffs", label: "Make the playoffs", goal: { type: "playoffs" } },
  { id: "division", label: "Win the division", goal: { type: "division" } },
  { id: "one", label: "Get the #1 seed", goal: { type: "seed", seed: 1 } },
  { id: "s2", label: "Reach the #2 seed", goal: { type: "seed", seed: 2 } },
  { id: "s3", label: "Reach the #3 seed", goal: { type: "seed", seed: 3 } },
  { id: "s4", label: "Reach the #4 seed", goal: { type: "seed", seed: 4 } },
  { id: "s5", label: "Reach the #5 seed", goal: { type: "seed", seed: 5 } },
  { id: "s6", label: "Reach the #6 seed", goal: { type: "seed", seed: 6 } },
  { id: "s7", label: "Reach the #7 seed", goal: { type: "seed", seed: 7 } },
];

function aliveTeams() {
  return TEAMS.filter((team) => !isEliminated(team.abbr)).sort((a, b) =>
    teamLabel(a).localeCompare(teamLabel(b)),
  );
}

export function ScenariosModal({ open, onClose, onApply }: ScenariosModalProps) {
  const [tab, setTab] = useState<Tab>("games");
  const [week, setWeek] = useState<17 | 18>(17);
  const [impactOnly, setImpactOnly] = useState(true);
  const [picks, setPicks] = useState<GamePicks>({});
  const [team, setTeam] = useState("WAS");
  const [goalId, setGoalId] = useState("playoffs");

  const alive = useMemo(() => new Set(TEAMS.filter((item) => !isEliminated(item.abbr)).map((item) => item.abbr)), []);
  const records = useMemo(() => recordsFromStandings(picks), [picks]);
  const seeds = useMemo(() => seedBoth(picks), [picks]);
  const games = gamesForWeek(week).filter((game) => !impactOnly || isPlayoffImpactGame(game, alive));
  const goal = GOALS.find((item) => item.id === goalId)?.goal ?? GOALS[0].goal;
  const paths = useMemo(() => {
    if (!open || tab !== "paths") return [];
    return solveTeamPaths(team, goal);
  }, [open, tab, team, goal]);

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  function setPick(gameId: string, pick: GamePick) {
    setPicks((current) => {
      const next = { ...current };
      if (next[gameId] === pick) delete next[gameId];
      else next[gameId] = pick;
      return next;
    });
  }

  function loadPath(path: TeamPath) {
    setPicks(path.picks);
    setTab("games");
    setWeek(17);
  }

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-ink/40 p-0 sm:items-center sm:p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="scenarios-heading"
        className="flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-t-2xl border border-line bg-card sm:rounded-2xl"
      >
        <header className="flex items-start justify-between gap-3 border-b border-line px-3 py-2 sm:px-4">
          <div>
            <h2 id="scenarios-heading" className="font-display text-2xl tracking-wide">
              Games & Scenarios
            </h2>
            <p className="mt-0.5 text-xs text-muted sm:text-sm">
              Pick Week 17 and Week 18 results here. The bracket changes only when you apply them.
            </p>
          </div>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
        </header>

        <div className="flex gap-2 border-b border-line px-3 py-1.5 sm:px-4">
          <div className="segmented" role="tablist" aria-label="Scenario tools">
            <button
              type="button"
              role="tab"
              aria-selected={tab === "games"}
              className={tab === "games" ? "is-active" : ""}
              onClick={() => setTab("games")}
            >
              Pick Games
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "paths"}
              className={tab === "paths" ? "is-active" : ""}
              onClick={() => setTab("paths")}
            >
              Team Paths
            </button>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-3 py-2 sm:px-4">
          {tab === "games" ? (
            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <div className="segmented" role="group" aria-label="Week">
                  <button type="button" className={week === 17 ? "is-active" : ""} onClick={() => setWeek(17)}>
                    Week 17
                  </button>
                  <button type="button" className={week === 18 ? "is-active" : ""} onClick={() => setWeek(18)}>
                    Week 18
                  </button>
                </div>
                <label className="inline-flex min-h-9 items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={impactOnly}
                    onChange={(event) => setImpactOnly(event.target.checked)}
                  />
                  Playoff-impact games
                </label>
                <p className="text-xs text-muted">
                  {week === 17 ? "Dec 31 – Jan 4" : "Jan 9–10"} · {games.length} games
                </p>
              </div>
              <div className="grid gap-1 sm:grid-cols-2">
                {(["AFC", "NFC"] as const).map((conference) => (
                  <p key={conference} className="rounded-md border border-line px-2 py-1 text-[11px] leading-4">
                    <span className="font-semibold tracking-wide text-muted uppercase">{conference} </span>
                    {seeds[conference]
                      .map((abbr, index) => `#${index + 1} ${abbr} ${formatTeamRecord(records[abbr])}`)
                      .join(" · ")}
                  </p>
                ))}
              </div>
              <div className="grid grid-cols-1 gap-1 md:grid-cols-2">
                {games.map((game) => {
                  const pick = picks[game.id];
                  const away = getTeam(game.away);
                  const home = getTeam(game.home);
                  return (
                    <div
                      key={game.id}
                      className="grid grid-cols-[minmax(0,1fr)_2rem_minmax(0,1fr)] items-center gap-1"
                    >
                      <button
                        type="button"
                        aria-pressed={pick === "away"}
                        aria-label={`${away.city} ${away.nickname} win at ${home.nickname}`}
                        onClick={() => setPick(game.id, "away")}
                        className={`flex h-8 min-w-0 items-center gap-1 rounded-md border px-1.5 text-left text-xs font-semibold ${
                          pick === "away" ? "border-ink bg-ink text-paper" : "border-line bg-paper"
                        }`}
                      >
                        <TeamLogo abbr={game.away} size={16} />
                        <span className="truncate">{away.nickname}</span>
                      </button>
                      <button
                        type="button"
                        aria-pressed={pick === "tie"}
                        aria-label={`Tie, ${away.nickname} at ${home.nickname}`}
                        onClick={() => setPick(game.id, "tie")}
                        className={`flex h-8 items-center justify-center rounded-md border text-[11px] font-semibold ${
                          pick === "tie" ? "border-ink bg-ink text-paper" : "border-line bg-paper"
                        }`}
                      >
                        T
                      </button>
                      <button
                        type="button"
                        aria-pressed={pick === "home"}
                        aria-label={`${home.city} ${home.nickname} win vs ${away.nickname}`}
                        onClick={() => setPick(game.id, "home")}
                        className={`flex h-8 min-w-0 items-center justify-end gap-1 rounded-md border px-1.5 text-right text-xs font-semibold ${
                          pick === "home" ? "border-ink bg-ink text-paper" : "border-line bg-paper"
                        }`}
                      >
                        <span className="truncate">{home.nickname}</span>
                        <TeamLogo abbr={game.home} size={16} />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <label className="flex flex-col gap-1 text-sm">
                Team
                <select
                  value={team}
                  onChange={(event) => setTeam(event.target.value)}
                  className="min-h-11 rounded-md border border-line bg-card px-2"
                >
                  {aliveTeams().map((item) => (
                    <option key={item.abbr} value={item.abbr}>
                      {teamLabel(item)}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1 text-sm">
                Goal
                <select
                  value={goalId}
                  onChange={(event) => setGoalId(event.target.value)}
                  className="min-h-11 rounded-md border border-line bg-card px-2"
                >
                  {GOALS.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </label>
              <p className="text-sm text-muted">
                {goalLabel(goal)} for the {teamLabel(getTeam(team))}.
              </p>
              {paths.length === 0 ? (
                <p className="text-sm">No clear path showed up from the remaining games.</p>
              ) : null}
              <div className="flex flex-col gap-2">
                {paths.map((path) => (
                  <article key={path.id} className="rounded-lg border border-line p-3">
                    <h3 className="font-display text-lg tracking-wide">{path.title}</h3>
                    <p className="mt-1 text-sm leading-6">{path.summary}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button type="button" className="btn btn-secondary" onClick={() => loadPath(path)}>
                        Load into Pick Games
                      </button>
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => {
                          setPicks(path.picks);
                          onApply(path.picks);
                        }}
                      >
                        Apply to Bracket
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}
        </div>

        {tab === "games" ? (
          <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-3 py-2 sm:px-4">
            <button type="button" className="btn btn-secondary" onClick={() => setPicks({})}>
              Clear picks
            </button>
            <button type="button" className="btn btn-primary" onClick={() => onApply(picks)}>
              Apply to Bracket
            </button>
          </footer>
        ) : null}
      </div>
    </div>
  );
}
