export type Conference = "AFC" | "NFC";
export type Division = "East" | "North" | "South" | "West";

export interface Team {
  abbr: string;
  city: string;
  nickname: string;
  conference: Conference;
  division: Division;
  primary: string;
  accent: string;
  wins: number;
  losses: number;
  ties: number;
  status?: string;
}

export const STANDINGS_AS_OF = "December 30, 2026";
export const STANDINGS_NOTE =
  "After Week 16, including Detroit 17, New York Giants 10.";

export const TEAMS: Team[] = [
  { abbr: "BUF", city: "Buffalo", nickname: "Bills", conference: "AFC", division: "East", primary: "#00338D", accent: "#C60C30", wins: 13, losses: 2, ties: 0, status: "Clinched AFC East" },
  { abbr: "MIA", city: "Miami", nickname: "Dolphins", conference: "AFC", division: "East", primary: "#008E97", accent: "#FC4C02", wins: 1, losses: 14, ties: 0 },
  { abbr: "NE", city: "New England", nickname: "Patriots", conference: "AFC", division: "East", primary: "#002244", accent: "#C60C30", wins: 8, losses: 7, ties: 0 },
  { abbr: "NYJ", city: "New York", nickname: "Jets", conference: "AFC", division: "East", primary: "#125740", accent: "#FFFFFF", wins: 6, losses: 9, ties: 0 },
  { abbr: "BAL", city: "Baltimore", nickname: "Ravens", conference: "AFC", division: "North", primary: "#241773", accent: "#9E7C0C", wins: 5, losses: 9, ties: 1 },
  { abbr: "CIN", city: "Cincinnati", nickname: "Bengals", conference: "AFC", division: "North", primary: "#FB4F14", accent: "#000000", wins: 10, losses: 5, ties: 0 },
  { abbr: "CLE", city: "Cleveland", nickname: "Browns", conference: "AFC", division: "North", primary: "#311D00", accent: "#FF3C00", wins: 8, losses: 7, ties: 0, status: "AFC No. 8" },
  { abbr: "PIT", city: "Pittsburgh", nickname: "Steelers", conference: "AFC", division: "North", primary: "#FFB612", accent: "#101820", wins: 8, losses: 6, ties: 1 },
  { abbr: "HOU", city: "Houston", nickname: "Texans", conference: "AFC", division: "South", primary: "#03202F", accent: "#A71930", wins: 6, losses: 9, ties: 0 },
  { abbr: "IND", city: "Indianapolis", nickname: "Colts", conference: "AFC", division: "South", primary: "#002C5F", accent: "#A2AAAD", wins: 4, losses: 11, ties: 0 },
  { abbr: "JAX", city: "Jacksonville", nickname: "Jaguars", conference: "AFC", division: "South", primary: "#006778", accent: "#D7A22A", wins: 11, losses: 4, ties: 0, status: "Clinched AFC South" },
  { abbr: "TEN", city: "Tennessee", nickname: "Titans", conference: "AFC", division: "South", primary: "#0C2340", accent: "#4B92DB", wins: 3, losses: 12, ties: 0 },
  { abbr: "DEN", city: "Denver", nickname: "Broncos", conference: "AFC", division: "West", primary: "#FB4F14", accent: "#002244", wins: 11, losses: 4, ties: 0, status: "Clinched playoff berth" },
  { abbr: "KC", city: "Kansas City", nickname: "Chiefs", conference: "AFC", division: "West", primary: "#E31837", accent: "#FFB81C", wins: 10, losses: 5, ties: 0 },
  { abbr: "LV", city: "Las Vegas", nickname: "Raiders", conference: "AFC", division: "West", primary: "#000000", accent: "#A5ACAF", wins: 6, losses: 9, ties: 0 },
  { abbr: "LAC", city: "Los Angeles", nickname: "Chargers", conference: "AFC", division: "West", primary: "#0080C6", accent: "#FFC20E", wins: 3, losses: 12, ties: 0 },
  { abbr: "DAL", city: "Dallas", nickname: "Cowboys", conference: "NFC", division: "East", primary: "#003594", accent: "#869397", wins: 5, losses: 10, ties: 0 },
  { abbr: "NYG", city: "New York", nickname: "Giants", conference: "NFC", division: "East", primary: "#0B2265", accent: "#A71930", wins: 8, losses: 6, ties: 1 },
  { abbr: "PHI", city: "Philadelphia", nickname: "Eagles", conference: "NFC", division: "East", primary: "#004C54", accent: "#A5ACAF", wins: 4, losses: 11, ties: 0 },
  { abbr: "WAS", city: "Washington", nickname: "Commanders", conference: "NFC", division: "East", primary: "#5A1414", accent: "#FFB612", wins: 7, losses: 7, ties: 1, status: "Owns tiebreaker over Giants" },
  { abbr: "CHI", city: "Chicago", nickname: "Bears", conference: "NFC", division: "North", primary: "#0B162A", accent: "#C83803", wins: 12, losses: 3, ties: 0, status: "Clinched playoff berth" },
  { abbr: "DET", city: "Detroit", nickname: "Lions", conference: "NFC", division: "North", primary: "#0076B6", accent: "#B0B7BC", wins: 12, losses: 3, ties: 0, status: "Clinched playoff berth" },
  { abbr: "GB", city: "Green Bay", nickname: "Packers", conference: "NFC", division: "North", primary: "#203731", accent: "#FFB612", wins: 8, losses: 7, ties: 0, status: "NFC No. 9" },
  { abbr: "MIN", city: "Minnesota", nickname: "Vikings", conference: "NFC", division: "North", primary: "#4F2683", accent: "#FFC62F", wins: 10, losses: 5, ties: 0 },
  { abbr: "ATL", city: "Atlanta", nickname: "Falcons", conference: "NFC", division: "South", primary: "#A71930", accent: "#000000", wins: 4, losses: 11, ties: 0 },
  { abbr: "CAR", city: "Carolina", nickname: "Panthers", conference: "NFC", division: "South", primary: "#0085CA", accent: "#101820", wins: 9, losses: 6, ties: 0, status: "Clinched NFC South" },
  { abbr: "NO", city: "New Orleans", nickname: "Saints", conference: "NFC", division: "South", primary: "#D3BC8D", accent: "#101820", wins: 5, losses: 10, ties: 0 },
  { abbr: "TB", city: "Tampa Bay", nickname: "Buccaneers", conference: "NFC", division: "South", primary: "#D50A0A", accent: "#FF7900", wins: 6, losses: 9, ties: 0 },
  { abbr: "ARI", city: "Arizona", nickname: "Cardinals", conference: "NFC", division: "West", primary: "#97233F", accent: "#000000", wins: 4, losses: 11, ties: 0 },
  { abbr: "LAR", city: "Los Angeles", nickname: "Rams", conference: "NFC", division: "West", primary: "#003594", accent: "#FFA300", wins: 8, losses: 7, ties: 0, status: "NFC No. 8" },
  { abbr: "SF", city: "San Francisco", nickname: "49ers", conference: "NFC", division: "West", primary: "#AA0000", accent: "#B3995D", wins: 13, losses: 2, ties: 0, status: "Clinched NFC West" },
  { abbr: "SEA", city: "Seattle", nickname: "Seahawks", conference: "NFC", division: "West", primary: "#002244", accent: "#69BE28", wins: 10, losses: 5, ties: 0 },
];

export const TEAM_BY_ABBR: Record<string, Team> = Object.fromEntries(
  TEAMS.map((team) => [team.abbr, team]),
);

export const DEFAULT_SEEDS: Record<Conference, string[]> = {
  AFC: ["BUF", "DEN", "JAX", "CIN", "KC", "PIT", "NE"],
  NFC: ["SF", "CHI", "CAR", "NYG", "DET", "MIN", "SEA"],
};

/** Division winners locked on the Dec. 30, 2026 picture. */
export const CLINCHED_DIVISIONS: Record<Conference, Partial<Record<Division, string>>> = {
  AFC: { East: "BUF", South: "JAX" },
  NFC: { South: "CAR", West: "SF" },
};

/** Teams that have clinched a playoff berth and cannot leave the field. */
export const CLINCHED_BERTHS: Record<Conference, readonly string[]> = {
  AFC: ["BUF", "JAX", "DEN"],
  NFC: ["SF", "CAR", "CHI", "DET"],
};

export const ELIMINATED: Record<Conference, readonly string[]> = {
  AFC: ["MIA", "NYJ", "BAL", "HOU", "IND", "TEN", "LV", "LAC"],
  NFC: ["PHI", "DAL", "TB", "NO", "ATL", "ARI"],
};

export function isEliminated(abbr: string): boolean {
  const team = TEAM_BY_ABBR[abbr];
  if (!team) return true;
  return ELIMINATED[team.conference].includes(abbr);
}

export function hasClinchedBerth(abbr: string): boolean {
  const team = TEAM_BY_ABBR[abbr];
  if (!team) return false;
  return CLINCHED_BERTHS[team.conference].includes(abbr);
}

export function clinchedDivisionWinner(
  conference: Conference,
  division: Division,
): string | null {
  return CLINCHED_DIVISIONS[conference][division] ?? null;
}

export function clinchLabel(abbr: string): string | null {
  const team = TEAM_BY_ABBR[abbr];
  if (!team) return null;
  if (clinchedDivisionWinner(team.conference, team.division) === abbr) {
    return `z · ${team.conference} ${team.division}`;
  }
  if (hasClinchedBerth(abbr)) return "x · playoff berth";
  return null;
}

export function getTeam(abbr: string): Team {
  const team = TEAM_BY_ABBR[abbr];
  if (!team) {
    throw new Error(`Unknown team: ${abbr}`);
  }
  return team;
}

export function teamsInConference(conference: Conference): Team[] {
  return TEAMS.filter((team) => team.conference === conference);
}

export function formatRecord(team: Team): string {
  return team.ties > 0
    ? `${team.wins}-${team.losses}-${team.ties}`
    : `${team.wins}-${team.losses}`;
}

export function teamLabel(team: Team): string {
  return `${team.city} ${team.nickname}`;
}

export function seedOf(seeds: string[], abbr: string): number {
  const index = seeds.indexOf(abbr);
  return index === -1 ? 0 : index + 1;
}

function divisionWinnerFromSeeds(seeds: string[], division: Division): string | null {
  const fromDivision = seeds
    .map((abbr, index) => ({ abbr, index }))
    .filter((item) => TEAM_BY_ABBR[item.abbr]?.division === division)
    .sort((a, b) => a.index - b.index);
  return fromDivision[0]?.abbr ?? null;
}

export function isValidSeedList(conference: Conference, seeds: string[]): boolean {
  if (seeds.length !== 7) return false;
  const unique = new Set(seeds);
  if (unique.size !== 7) return false;
  if (!seeds.every((abbr) => TEAM_BY_ABBR[abbr]?.conference === conference)) return false;
  if (seeds.some((abbr) => isEliminated(abbr))) return false;
  if (CLINCHED_BERTHS[conference].some((abbr) => !unique.has(abbr))) return false;

  for (const division of ["East", "North", "South", "West"] as Division[]) {
    const locked = clinchedDivisionWinner(conference, division);
    if (locked && divisionWinnerFromSeeds(seeds, division) !== locked) return false;
  }
  return true;
}
