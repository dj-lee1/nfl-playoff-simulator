import { COMPLETED_GAMES, REMAINING_GAMES, type RemainingGame } from "./results";
import {
  TEAMS,
  getTeam,
  type Conference,
  type Division,
} from "./teams";

export type GamePick = "away" | "home" | "tie";
export type GamePicks = Record<string, GamePick>;

export interface TeamRecord {
  wins: number;
  losses: number;
  ties: number;
}

export interface StandingRow extends TeamRecord {
  abbr: string;
  divisionWins: number;
  divisionLosses: number;
  divisionTies: number;
  conferenceWins: number;
  conferenceLosses: number;
  conferenceTies: number;
  pointsFor: number;
  pointsAgainst: number;
  conferencePointsFor: number;
  conferencePointsAgainst: number;
}

interface PlayedGame {
  away: string;
  home: string;
  awayScore: number;
  homeScore: number;
}

const DIVISIONS: Division[] = ["East", "North", "South", "West"];

export function winPct(record: TeamRecord): number {
  const games = record.wins + record.losses + record.ties;
  if (games === 0) return 0;
  return (record.wins + record.ties * 0.5) / games;
}

function pct(wins: number, losses: number, ties: number): number {
  return winPct({ wins, losses, ties });
}

export function defaultRecords(): Record<string, TeamRecord> {
  return Object.fromEntries(
    TEAMS.map((team) => [team.abbr, { wins: team.wins, losses: team.losses, ties: team.ties }]),
  );
}

const WEEK_ORDER: Record<17 | 18, string[]> = {
  17: [
    "W17-BAL-CIN",
    "W17-WAS-JAX",
    "W17-KC-LAC",
    "W17-NO-ATL",
    "W17-SEA-CAR",
    "W17-IND-CLE",
    "W17-NYG-DAL",
    "W17-BUF-MIA",
    "W17-MIN-NYJ",
    "W17-LAR-TB",
    "W17-PIT-TEN",
    "W17-LV-ARI",
    "W17-DET-CHI",
    "W17-PHI-SF",
    "W17-DEN-NE",
    "W17-HOU-GB",
  ],
  18: [
    "W18-NYJ-BUF",
    "W18-CLE-CIN",
    "W18-LAC-DEN",
    "W18-DET-GB",
    "W18-JAX-IND",
    "W18-LV-KC",
    "W18-SEA-LAR",
    "W18-CHI-MIN",
    "W18-MIA-NE",
    "W18-TB-NO",
    "W18-PHI-NYG",
    "W18-SF-ARI",
    "W18-DAL-WAS",
    "W18-ATL-CAR",
    "W18-PIT-BAL",
    "W18-TEN-HOU",
  ],
};

export function gamesForWeek(week: 17 | 18): RemainingGame[] {
  const byId = new Map(REMAINING_GAMES.map((game) => [game.id, game]));
  return WEEK_ORDER[week].map((id) => byId.get(id)).filter((game): game is RemainingGame => Boolean(game));
}

function simulatedGames(picks: GamePicks): PlayedGame[] {
  const games: PlayedGame[] = COMPLETED_GAMES.map((game) => ({
    away: game.away,
    home: game.home,
    awayScore: game.awayScore,
    homeScore: game.homeScore,
  }));

  for (const game of REMAINING_GAMES) {
    const pick = picks[game.id];
    if (!pick) continue;
    if (pick === "away") games.push({ away: game.away, home: game.home, awayScore: 1, homeScore: 0 });
    else if (pick === "home") games.push({ away: game.away, home: game.home, awayScore: 0, homeScore: 1 });
    else games.push({ away: game.away, home: game.home, awayScore: 0, homeScore: 0 });
  }
  return games;
}

export function computeStandings(picks: GamePicks = {}): Record<string, StandingRow> {
  const rows = Object.fromEntries(
    TEAMS.map((team) => [
      team.abbr,
      {
        abbr: team.abbr,
        wins: 0,
        losses: 0,
        ties: 0,
        divisionWins: 0,
        divisionLosses: 0,
        divisionTies: 0,
        conferenceWins: 0,
        conferenceLosses: 0,
        conferenceTies: 0,
        pointsFor: 0,
        pointsAgainst: 0,
        conferencePointsFor: 0,
        conferencePointsAgainst: 0,
      } satisfies StandingRow,
    ]),
  ) as Record<string, StandingRow>;

  for (const game of simulatedGames(picks)) {
    const away = rows[game.away];
    const home = rows[game.home];
    const awayTeam = getTeam(game.away);
    const homeTeam = getTeam(game.home);
    const sameDivision =
      awayTeam.conference === homeTeam.conference && awayTeam.division === homeTeam.division;
    const sameConference = awayTeam.conference === homeTeam.conference;

    away.pointsFor += game.awayScore;
    away.pointsAgainst += game.homeScore;
    home.pointsFor += game.homeScore;
    home.pointsAgainst += game.awayScore;
    if (sameConference) {
      away.conferencePointsFor += game.awayScore;
      away.conferencePointsAgainst += game.homeScore;
      home.conferencePointsFor += game.homeScore;
      home.conferencePointsAgainst += game.awayScore;
    }

    const apply = (team: StandingRow, result: "win" | "loss" | "tie") => {
      if (result === "win") team.wins += 1;
      else if (result === "loss") team.losses += 1;
      else team.ties += 1;
      if (sameDivision) {
        if (result === "win") team.divisionWins += 1;
        else if (result === "loss") team.divisionLosses += 1;
        else team.divisionTies += 1;
      }
      if (sameConference) {
        if (result === "win") team.conferenceWins += 1;
        else if (result === "loss") team.conferenceLosses += 1;
        else team.conferenceTies += 1;
      }
    };

    if (game.awayScore > game.homeScore) {
      apply(away, "win");
      apply(home, "loss");
    } else if (game.homeScore > game.awayScore) {
      apply(home, "win");
      apply(away, "loss");
    } else {
      apply(away, "tie");
      apply(home, "tie");
    }
  }

  return rows;
}

function gamesBetween(games: PlayedGame[], clubs: string[]): PlayedGame[] {
  const set = new Set(clubs);
  return games.filter((game) => set.has(game.away) && set.has(game.home));
}

function recordIn(games: PlayedGame[], abbr: string): TeamRecord {
  const record = { wins: 0, losses: 0, ties: 0 };
  for (const game of games) {
    if (game.away !== abbr && game.home !== abbr) continue;
    const scored = game.away === abbr ? game.awayScore : game.homeScore;
    const allowed = game.away === abbr ? game.homeScore : game.awayScore;
    if (scored > allowed) record.wins += 1;
    else if (scored < allowed) record.losses += 1;
    else record.ties += 1;
  }
  return record;
}

function headToHeadPct(games: PlayedGame[], abbr: string, opponents: string[]): number | null {
  const relevant = gamesBetween(games, [abbr, ...opponents]);
  const record = recordIn(relevant, abbr);
  if (record.wins + record.losses + record.ties === 0) return null;
  return winPct(record);
}

function commonGamePct(
  games: PlayedGame[],
  clubs: string[],
  abbr: string,
  minimumGames: number,
): number | null {
  const opponents = new Map<string, Set<string>>();
  for (const club of clubs) opponents.set(club, new Set());
  for (const game of games) {
    if (opponents.has(game.away)) opponents.get(game.away)!.add(game.home);
    if (opponents.has(game.home)) opponents.get(game.home)!.add(game.away);
  }
  const common = [...(opponents.get(clubs[0]) ?? [])].filter(
    (opponent) => !clubs.includes(opponent) && clubs.every((club) => opponents.get(club)?.has(opponent)),
  );
  const relevant = games.filter(
    (game) =>
      (game.away === abbr && common.includes(game.home)) ||
      (game.home === abbr && common.includes(game.away)),
  );
  if (relevant.length < minimumGames) return null;
  return winPct(recordIn(relevant, abbr));
}

function headToHeadApplies(games: PlayedGame[], clubs: string[]): boolean {
  if (clubs.length < 2) return false;
  for (const club of clubs) {
    const played = new Set<string>();
    for (const game of games) {
      if (game.away === club) played.add(game.home);
      if (game.home === club) played.add(game.away);
    }
    if (clubs.some((other) => other !== club && !played.has(other))) return false;
  }
  return true;
}

function strength(games: PlayedGame[], standings: Record<string, StandingRow>, abbr: string, victoryOnly: boolean): number {
  let total = 0;
  let count = 0;
  for (const game of games) {
    if (game.away !== abbr && game.home !== abbr) continue;
    const opponent = game.away === abbr ? game.home : game.away;
    const scored = game.away === abbr ? game.awayScore : game.homeScore;
    const allowed = game.away === abbr ? game.homeScore : game.awayScore;
    const won = scored > allowed;
    const tied = scored === allowed;
    if (victoryOnly && !won && !tied) continue;
    const weight = tied && victoryOnly ? 0.5 : 1;
    total += winPct(standings[opponent]) * weight;
    count += weight;
  }
  return count === 0 ? 0 : total / count;
}

function compareNullable(a: number | null, b: number | null): number {
  if (a === null || b === null || a === b) return 0;
  return b - a;
}

function rankTiedDivision(
  clubs: string[],
  games: PlayedGame[],
  standings: Record<string, StandingRow>,
): string[] {
  if (clubs.length <= 1) return clubs;
  const remaining = [...clubs];
  const h2hReady = headToHeadApplies(games, remaining);

  if (remaining.length > 2 && h2hReady) {
    const sweep = remaining.find((club) => {
      const others = remaining.filter((item) => item !== club);
      return headToHeadPct(games, club, others) === 1;
    });
    const swept = remaining.find((club) => {
      const others = remaining.filter((item) => item !== club);
      return headToHeadPct(games, club, others) === 0;
    });
    if (sweep) {
      return [sweep, ...rankTiedDivision(remaining.filter((club) => club !== sweep), games, standings)];
    }
    if (swept) {
      return [...rankTiedDivision(remaining.filter((club) => club !== swept), games, standings), swept];
    }
  }

  const scored = remaining.map((abbr) => {
    const row = standings[abbr];
    const others = remaining.filter((club) => club !== abbr);
    return {
      abbr,
      h2h: h2hReady ? headToHeadPct(games, abbr, others) : null,
      division: pct(row.divisionWins, row.divisionLosses, row.divisionTies),
      common: commonGamePct(games, remaining, abbr, 1),
      conference: pct(row.conferenceWins, row.conferenceLosses, row.conferenceTies),
      sov: strength(games, standings, abbr, true),
      sos: strength(games, standings, abbr, false),
      net: row.pointsFor - row.pointsAgainst,
    };
  });

  scored.sort((a, b) => {
    return (
      compareNullable(a.h2h, b.h2h) ||
      b.division - a.division ||
      compareNullable(a.common, b.common) ||
      b.conference - a.conference ||
      b.sov - a.sov ||
      b.sos - a.sos ||
      b.net - a.net ||
      a.abbr.localeCompare(b.abbr)
    );
  });

  if (scored.length > 2) {
    const best = scored[0];
    const tied = scored.filter(
      (item) =>
        item.h2h === best.h2h &&
        item.division === best.division &&
        item.common === best.common &&
        item.conference === best.conference &&
        item.sov === best.sov &&
        item.sos === best.sos &&
        item.net === best.net,
    );
    if (tied.length > 1 && tied.length < scored.length) {
      const winners = rankTiedDivision(
        tied.map((item) => item.abbr),
        games,
        standings,
      );
      const rest = scored.filter((item) => !tied.includes(item)).map((item) => item.abbr);
      return [...winners, ...rankTiedDivision(rest, games, standings)];
    }
  }

  return scored.map((item) => item.abbr);
}

function rankDivision(
  clubs: string[],
  games: PlayedGame[],
  standings: Record<string, StandingRow>,
): string[] {
  const groups = new Map<string, string[]>();
  for (const club of clubs) {
    const key = winPct(standings[club]).toFixed(6);
    const group = groups.get(key) ?? [];
    group.push(club);
    groups.set(key, group);
  }
  return [...groups.entries()]
    .sort((a, b) => Number(b[0]) - Number(a[0]))
    .flatMap(([, group]) => rankTiedDivision(group, games, standings));
}

function compareConference(
  a: string,
  b: string,
  games: PlayedGame[],
  standings: Record<string, StandingRow>,
): number {
  const left = standings[a];
  const right = standings[b];
  const pctDiff = winPct(right) - winPct(left);
  if (pctDiff !== 0) return pctDiff;

  const played = gamesBetween(games, [a, b]);
  if (played.length > 0) {
    const h2h = (headToHeadPct(games, b, [a]) ?? 0) - (headToHeadPct(games, a, [b]) ?? 0);
    if (h2h !== 0) return h2h;
  }

  const conf =
    pct(right.conferenceWins, right.conferenceLosses, right.conferenceTies) -
    pct(left.conferenceWins, left.conferenceLosses, left.conferenceTies);
  if (conf !== 0) return conf;

  const commonA = commonGamePct(games, [a, b], a, 4);
  const commonB = commonGamePct(games, [a, b], b, 4);
  const common = compareNullable(commonA, commonB);
  if (common !== 0) return common;

  const sov = strength(games, standings, b, true) - strength(games, standings, a, true);
  if (sov !== 0) return sov;
  const sos = strength(games, standings, b, false) - strength(games, standings, a, false);
  if (sos !== 0) return sos;
  const net = right.pointsFor - right.pointsAgainst - (left.pointsFor - left.pointsAgainst);
  if (net !== 0) return net;
  return a.localeCompare(b);
}

export function seedConference(conference: Conference, picks: GamePicks = {}): string[] {
  const standings = computeStandings(picks);
  const games = simulatedGames(picks);
  const winners: string[] = [];
  const rest: string[] = [];

  for (const division of DIVISIONS) {
    const clubs = TEAMS.filter(
      (team) => team.conference === conference && team.division === division,
    ).map((team) => team.abbr);
    const ranked = rankDivision(clubs, games, standings);
    winners.push(ranked[0]);
    rest.push(...ranked.slice(1));
  }

  winners.sort((a, b) => compareConference(a, b, games, standings));

  const wildcards = [...rest].sort((a, b) => compareConference(a, b, games, standings));
  return [...winners, ...wildcards.slice(0, 3)];
}

export function seedBoth(picks: GamePicks = {}): Record<Conference, string[]> {
  return {
    AFC: seedConference("AFC", picks),
    NFC: seedConference("NFC", picks),
  };
}

export function recordsFromStandings(picks: GamePicks = {}): Record<string, TeamRecord> {
  const standings = computeStandings(picks);
  return Object.fromEntries(
    Object.values(standings).map((row) => [
      row.abbr,
      { wins: row.wins, losses: row.losses, ties: row.ties },
    ]),
  );
}

export function formatTeamRecord(record: TeamRecord): string {
  return record.ties > 0
    ? `${record.wins}-${record.losses}-${record.ties}`
    : `${record.wins}-${record.losses}`;
}

export function isPlayoffImpactGame(game: RemainingGame, alive: Set<string>): boolean {
  return alive.has(game.away) || alive.has(game.home);
}
