import { REMAINING_GAMES, type RemainingGame } from "./results";
import { seedConference, type GamePicks } from "./standings";
import {
  getTeam,
  isEliminated,
  teamLabel,
  teamsInConference,
  type Conference,
} from "./teams";

export type PathGoal =
  | { type: "playoffs" }
  | { type: "division" }
  | { type: "seed"; seed: number };

export interface TeamPath {
  id: string;
  title: string;
  summary: string;
  picks: GamePicks;
}

export function goalLabel(goal: PathGoal): string {
  if (goal.type === "playoffs") return "Make the playoffs";
  if (goal.type === "division") return "Win the division";
  if (goal.seed === 1) return "Get the #1 seed";
  return `Reach the #${goal.seed} seed`;
}

export function alivePathTeams(): string[] {
  return (["AFC", "NFC"] as Conference[])
    .flatMap((conference) => teamsInConference(conference))
    .filter((team) => !isEliminated(team.abbr))
    .map((team) => team.abbr);
}

function remainingFor(abbr: string): RemainingGame[] {
  return REMAINING_GAMES.filter((game) => game.away === abbr || game.home === abbr);
}

function gameSpot(game: RemainingGame, abbr: string): string {
  return game.away === abbr ? `at ${game.home}` : `vs ${game.away}`;
}

function winsIn(picks: GamePicks, abbr: string): number {
  return remainingFor(abbr).filter((game) => {
    const pick = picks[game.id];
    return (pick === "away" && game.away === abbr) || (pick === "home" && game.home === abbr);
  }).length;
}

function winsDivision(abbr: string, picks: GamePicks): boolean {
  const team = getTeam(abbr);
  const seeds = seedConference(team.conference, picks);
  return seeds.slice(0, 4).includes(abbr);
}

function achieves(abbr: string, goal: PathGoal, picks: GamePicks): boolean {
  const seeds = seedConference(getTeam(abbr).conference, picks);
  if (goal.type === "playoffs") return seeds.includes(abbr);
  if (goal.type === "division") return winsDivision(abbr, picks);
  return seeds[goal.seed - 1] === abbr;
}

function addGames(target: RemainingGame[], abbr: string) {
  for (const game of remainingFor(abbr)) {
    if (!target.some((item) => item.id === game.id)) target.push(game);
  }
}

function relevantGames(abbr: string, goal: PathGoal): RemainingGame[] {
  const team = getTeam(abbr);
  const seeds = seedConference(team.conference, {});
  const games: RemainingGame[] = [];
  addGames(games, abbr);

  const rivals: string[] = [];
  if (goal.type === "division" || goal.type === "playoffs") {
    for (const other of teamsInConference(team.conference)) {
      if (other.division === team.division && other.abbr !== abbr && !isEliminated(other.abbr)) {
        rivals.push(other.abbr);
      }
    }
  }
  if (goal.type === "playoffs" || goal.type === "seed") {
    if (goal.type === "seed") {
      rivals.push(seeds[goal.seed - 1]);
      if (goal.seed > 1) rivals.push(seeds[goal.seed - 2]);
      if (goal.seed < 7) rivals.push(seeds[goal.seed]);
    }
    rivals.push(seeds[6], seeds[5], seeds[4]);
    for (const other of teamsInConference(team.conference)) {
      if (other.division === team.division && other.abbr !== abbr && !isEliminated(other.abbr)) {
        rivals.push(other.abbr);
      }
    }
    rivals.push(seeds[0]);
    for (const other of teamsInConference(team.conference)) {
      if (!isEliminated(other.abbr) && !seeds.includes(other.abbr)) rivals.push(other.abbr);
    }
  }

  for (const rival of rivals) {
    if (!rival || rival === abbr) continue;
    const next = [...games];
    addGames(next, rival);
    if (next.length > 8) continue;
    games.splice(0, games.length, ...next);
  }
  return games;
}

function enumerate(games: RemainingGame[]): GamePicks[] {
  const outcomes: GamePicks[] = [];
  const total = 2 ** games.length;
  for (let mask = 0; mask < total; mask += 1) {
    const picks: GamePicks = {};
    games.forEach((game, index) => {
      picks[game.id] = mask & (1 << index) ? "home" : "away";
    });
    outcomes.push(picks);
  }
  return outcomes;
}

function winPhrase(abbr: string, wins: number): string {
  const games = remainingFor(abbr);
  const spots = games.map((game) => gameSpot(game, abbr)).join(", ");
  if (games.length === 2 && wins === 2) return `${abbr} wins both (${spots})`;
  if (games.length === 2 && wins === 1) return `${abbr} wins 1 of 2 (${spots})`;
  if (games.length === 2 && wins === 0) return `${abbr} loses both (${spots})`;
  if (wins === games.length) return `${abbr} wins all ${games.length} (${spots})`;
  return `${abbr} wins ${wins} of ${games.length} (${spots})`;
}

function rivalPhrase(abbr: string, maxWins: number): string {
  const games = remainingFor(abbr);
  const spots = games.map((game) => gameSpot(game, abbr)).join(" or ");
  if (games.length === 2 && maxWins === 0) return `${abbr} loses both (${spots})`;
  if (games.length === 2 && maxWins === 1) return `${abbr} loses at least 1 (${spots})`;
  if (maxWins === 0) return `${abbr} loses all ${games.length} (${spots})`;
  return `${abbr} wins at most ${maxWins} (${spots})`;
}

function pickExample(
  outcomes: Array<{ picks: GamePicks; ok: boolean }>,
  abbr: string,
  wins: number,
  limits: Array<{ rival: string; maxWins: number }>,
): GamePicks | null {
  const match = outcomes.find((item) => {
    if (!item.ok || winsIn(item.picks, abbr) !== wins) return false;
    return limits.every((limit) => winsIn(item.picks, limit.rival) <= limit.maxWins);
  });
  return match?.picks ?? null;
}

export function solveTeamPaths(abbr: string, goal: PathGoal): TeamPath[] {
  if (isEliminated(abbr)) return [];
  const team = getTeam(abbr);
  const games = relevantGames(abbr, goal);
  const own = remainingFor(abbr);

  if (games.length === 0) {
    return achieves(abbr, goal, {})
      ? [
          {
            id: "hold",
            title: "Already there",
            summary: `${teamLabel(team)} already has this spot on the December 30 picture.`,
            picks: {},
          },
        ]
      : [];
  }

  const outcomes = enumerate(games).map((picks) => ({
    picks,
    ok: achieves(abbr, goal, picks),
  }));

  const paths: TeamPath[] = [];
  if (achieves(abbr, goal, {})) {
    paths.push({
      id: "hold",
      title: "Already there",
      summary: `${teamLabel(team)} already holds this spot. Use Pick Games to see which remaining results keep it.`,
      picks: {},
    });
  }

  const present = new Set(games.flatMap((game) => [game.away, game.home]));
  const seeds = seedConference(team.conference, {});
  const rivals = [
    seeds[6],
    seeds[5],
    seeds[4],
    ...teamsInConference(team.conference)
      .filter((other) => other.division === team.division)
      .map((other) => other.abbr),
    seeds[0],
    ...present,
  ].filter(
    (club, index, list) =>
      club !== abbr && present.has(club) && !isEliminated(club) && list.indexOf(club) === index,
  );

  for (let wins = own.length; wins >= 1; wins -= 1) {
    const bucket = outcomes.filter((item) => winsIn(item.picks, abbr) === wins);
    if (!bucket.some((item) => item.ok)) continue;

    const limits: Array<{ rival: string; maxWins: number }> = [];
    let guaranteed = bucket.every((item) => item.ok);

    if (!guaranteed) {
      for (const rival of rivals) {
        const rivalGames = remainingFor(rival).filter((game) =>
          games.some((item) => item.id === game.id),
        );
        if (rivalGames.length === 0) continue;
        for (let maxWins = rivalGames.length - 1; maxWins >= 0; maxWins -= 1) {
          const subset = bucket.filter((item) => winsIn(item.picks, rival) <= maxWins);
          if (subset.length > 0 && subset.every((item) => item.ok)) {
            limits.push({ rival, maxWins });
            guaranteed = true;
            break;
          }
        }
        if (guaranteed) break;
      }
    }

    if (!guaranteed && limits.length === 0) {
      // Try two rivals together when one rival is not enough.
      outer: for (let i = 0; i < rivals.length; i += 1) {
        for (let j = i + 1; j < rivals.length; j += 1) {
          const first = rivals[i];
          const second = rivals[j];
          const firstMax = Math.max(0, remainingFor(first).length - 1);
          const secondMax = Math.max(0, remainingFor(second).length - 1);
          for (let a = firstMax; a >= 0; a -= 1) {
            for (let b = secondMax; b >= 0; b -= 1) {
              const subset = bucket.filter(
                (item) => winsIn(item.picks, first) <= a && winsIn(item.picks, second) <= b,
              );
              if (subset.length > 0 && subset.every((item) => item.ok)) {
                limits.push({ rival: first, maxWins: a }, { rival: second, maxWins: b });
                guaranteed = true;
                break outer;
              }
            }
          }
        }
      }
    }

    if (!guaranteed) continue;
    const picks = pickExample(outcomes, abbr, wins, limits);
    if (!picks) continue;
    const focused: GamePicks = {};
    const focusTeams = new Set([abbr, ...limits.map((limit) => limit.rival)]);
    for (const game of REMAINING_GAMES) {
      if (picks[game.id] && (focusTeams.has(game.away) || focusTeams.has(game.home))) {
        focused[game.id] = picks[game.id];
      }
    }
    const chosen = achieves(abbr, goal, focused) ? focused : picks;

    const rivalText = limits.map((limit) => rivalPhrase(limit.rival, limit.maxWins)).join(" AND ");
    paths.push({
      id: `wins-${wins}`,
      title: `Path ${paths.filter((path) => path.id !== "hold").length + 1}`,
      summary: rivalText ? `${winPhrase(abbr, wins)} AND ${rivalText}.` : `${winPhrase(abbr, wins)}.`,
      picks: chosen,
    });

    if (paths.filter((path) => path.id !== "hold").length >= 3) break;
  }

  return paths.slice(0, 4);
}
