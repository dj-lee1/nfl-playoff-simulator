import {
  CLINCHED_BERTHS,
  clinchedDivisionWinner,
  getTeam,
  hasClinchedBerth,
  isEliminated,
  teamsInConference,
  type Conference,
  type Division,
  type Team,
} from "./teams";
import type { TeamRecord } from "./standings";

export const DIVISIONS: Division[] = ["East", "North", "South", "West"];

export type RecordMap = Record<string, TeamRecord>;

export interface ConferencePicture {
  divisionWinners: Record<Division, string>;
  wildcards: [string, string, string];
}

export type SeedDropTarget =
  | { type: "division"; division: Division }
  | { type: "wildcard"; index: number }
  | { type: "hunt" };

export function withRecord(team: Team, records?: RecordMap): Team {
  const record = records?.[team.abbr];
  return record ? { ...team, ...record } : team;
}

export function winPct(team: Team): number {
  const games = team.wins + team.losses + team.ties;
  if (games === 0) return 0;
  return (team.wins + team.ties * 0.5) / games;
}

export function compareByRecord(a: Team, b: Team): number {
  const pct = winPct(b) - winPct(a);
  if (pct !== 0) return pct;
  if (b.wins !== a.wins) return b.wins - a.wins;
  if (a.losses !== b.losses) return a.losses - b.losses;
  return a.abbr.localeCompare(b.abbr);
}

export function teamsInDivision(
  conference: Conference,
  division: Division,
  records?: RecordMap,
): Team[] {
  return teamsInConference(conference)
    .filter((team) => team.division === division)
    .map((team) => withRecord(team, records))
    .sort(compareByRecord);
}

export function selectableDivisionTeams(
  conference: Conference,
  division: Division,
  records?: RecordMap,
): Team[] {
  const locked = clinchedDivisionWinner(conference, division);
  const alive = teamsInDivision(conference, division, records).filter(
    (team) => !isEliminated(team.abbr),
  );
  if (locked) return alive.filter((team) => team.abbr === locked);
  return alive;
}

function aliveTeams(conference: Conference, records?: RecordMap): Team[] {
  return teamsInConference(conference)
    .filter((team) => !isEliminated(team.abbr))
    .map((team) => withRecord(team, records))
    .sort(compareByRecord);
}

export function sortAbbrsByRecord(abbrs: string[], records?: RecordMap): string[] {
  return [...abbrs].sort((a, b) =>
    compareByRecord(withRecord(getTeam(a), records), withRecord(getTeam(b), records)),
  );
}

export function seedsFromPicture(picture: ConferencePicture, records?: RecordMap): string[] {
  const winners = sortAbbrsByRecord(
    DIVISIONS.map((division) => picture.divisionWinners[division]),
    records,
  );
  const wildcards = sortAbbrsByRecord(picture.wildcards, records);
  return [...winners, ...wildcards];
}

function bestAvailable(conference: Conference, taken: Set<string>, records?: RecordMap): string {
  const next = aliveTeams(conference, records).find((team) => !taken.has(team.abbr));
  if (!next) {
    throw new Error(`No remaining ${conference} team`);
  }
  return next.abbr;
}

function keepClinchedInField(
  conference: Conference,
  divisionWinners: Record<Division, string>,
  wildcards: string[],
  records?: RecordMap,
): [string, string, string] {
  const winnerSet = new Set(Object.values(divisionWinners));
  const next = wildcards.filter((abbr) => !winnerSet.has(abbr) && !isEliminated(abbr));

  for (const abbr of CLINCHED_BERTHS[conference]) {
    if (!winnerSet.has(abbr) && !next.includes(abbr)) next.push(abbr);
  }

  while (next.length > 3) {
    const droppable = sortAbbrsByRecord(
      next.filter((abbr) => !hasClinchedBerth(abbr)),
      records,
    );
    const drop = droppable[droppable.length - 1];
    if (!drop) break;
    next.splice(next.indexOf(drop), 1);
  }

  const taken = new Set([...winnerSet, ...next]);
  while (next.length < 3) {
    const fill = bestAvailable(conference, taken, records);
    next.push(fill);
    taken.add(fill);
  }

  return sortAbbrsByRecord(next.slice(0, 3), records) as [string, string, string];
}

export function pictureFromSeeds(
  conference: Conference,
  seeds: string[],
  records?: RecordMap,
): ConferencePicture {
  const divisionWinners = {} as Record<Division, string>;

  for (const division of DIVISIONS) {
    const fromField = seeds
      .map((abbr, index) => ({ abbr, index }))
      .filter((item) => getTeam(item.abbr).division === division)
      .sort((a, b) => a.index - b.index);
    const locked = clinchedDivisionWinner(conference, division);
    divisionWinners[division] =
      locked ?? fromField[0]?.abbr ?? selectableDivisionTeams(conference, division, records)[0].abbr;
  }

  const winnerSet = new Set(Object.values(divisionWinners));
  const wildcards = seeds.filter((abbr) => !winnerSet.has(abbr) && !isEliminated(abbr));

  return {
    divisionWinners,
    wildcards: keepClinchedInField(conference, divisionWinners, wildcards, records),
  };
}

export function setDivisionWinner(
  conference: Conference,
  picture: ConferencePicture,
  division: Division,
  abbr: string,
  records?: RecordMap,
): ConferencePicture {
  const team = getTeam(abbr);
  if (team.conference !== conference || team.division !== division || isEliminated(abbr)) {
    return picture;
  }
  const locked = clinchedDivisionWinner(conference, division);
  if (locked && abbr !== locked) return picture;

  const divisionWinners = { ...picture.divisionWinners, [division]: abbr };
  return {
    divisionWinners,
    wildcards: keepClinchedInField(conference, divisionWinners, picture.wildcards, records),
  };
}

export function setWildcard(
  picture: ConferencePicture,
  index: number,
  abbr: string,
  records?: RecordMap,
): ConferencePicture {
  if (index < 0 || index > 2) return picture;
  if (Object.values(picture.divisionWinners).includes(abbr) || isEliminated(abbr)) return picture;
  const current = picture.wildcards[index];
  if (hasClinchedBerth(current) && abbr !== current) return picture;

  const wildcards = [...picture.wildcards] as [string, string, string];
  const existing = wildcards.indexOf(abbr);
  if (existing >= 0 && existing !== index) {
    wildcards[existing] = wildcards[index];
  }
  wildcards[index] = abbr;

  return {
    divisionWinners: picture.divisionWinners,
    wildcards: sortAbbrsByRecord(wildcards, records) as [string, string, string],
  };
}

export function wildcardOptions(
  conference: Conference,
  picture: ConferencePicture,
  current: string,
  records?: RecordMap,
): Team[] {
  const blocked = new Set([
    ...Object.values(picture.divisionWinners),
    ...picture.wildcards.filter((abbr) => abbr !== current),
  ]);
  if (hasClinchedBerth(current)) {
    return [withRecord(getTeam(current), records)];
  }
  return aliveTeams(conference, records).filter((team) => !blocked.has(team.abbr));
}

export function teamsInTheHunt(
  conference: Conference,
  seeds: string[],
  records?: RecordMap,
): Team[] {
  const field = new Set(seeds);
  return aliveTeams(conference, records).filter((team) => !field.has(team.abbr));
}

function replacementWinner(
  conference: Conference,
  division: Division,
  outgoing: string,
  records?: RecordMap,
): string | null {
  const locked = clinchedDivisionWinner(conference, division);
  if (locked) return locked === outgoing ? null : locked;
  const next = selectableDivisionTeams(conference, division, records).find(
    (team) => team.abbr !== outgoing,
  );
  return next?.abbr ?? null;
}

export function dropTeamOnSlot(
  conference: Conference,
  seeds: string[],
  abbr: string,
  target: SeedDropTarget,
  records?: RecordMap,
): string[] {
  if (isEliminated(abbr) || getTeam(abbr).conference !== conference) return [...seeds];

  const picture = pictureFromSeeds(conference, seeds, records);
  const team = getTeam(abbr);
  const currentDivision = DIVISIONS.find((division) => picture.divisionWinners[division] === abbr);
  const wildcardIndex = picture.wildcards.indexOf(abbr);

  if (target.type === "division") {
    if (team.division !== target.division) return [...seeds];
    return seedsFromPicture(
      setDivisionWinner(conference, picture, target.division, abbr, records),
      records,
    );
  }

  if (target.type === "wildcard") {
    if (target.index < 0 || target.index > 2) return [...seeds];
    if (clinchedDivisionWinner(conference, team.division) === abbr) return [...seeds];

    let next = picture;
    if (currentDivision) {
      const replacement = replacementWinner(conference, currentDivision, abbr, records);
      if (!replacement || replacement === abbr) return [...seeds];
      next = setDivisionWinner(conference, next, currentDivision, replacement, records);
    }
    if (Object.values(next.divisionWinners).includes(abbr)) return [...seeds];
    return seedsFromPicture(setWildcard(next, target.index, abbr, records), records);
  }

  if (hasClinchedBerth(abbr) || clinchedDivisionWinner(conference, team.division) === abbr) {
    return [...seeds];
  }
  if (!currentDivision && wildcardIndex < 0) return [...seeds];

  let next = picture;
  if (currentDivision) {
    const replacement = replacementWinner(conference, currentDivision, abbr, records);
    if (!replacement || replacement === abbr) return [...seeds];
    next = setDivisionWinner(conference, next, currentDivision, replacement, records);
  }

  const hunt = aliveTeams(conference, records).find(
    (candidate) =>
      candidate.abbr !== abbr &&
      !Object.values(next.divisionWinners).includes(candidate.abbr) &&
      !next.wildcards.includes(candidate.abbr),
  );
  const slot = next.wildcards.indexOf(abbr);
  if (slot < 0 || !hunt) return [...seeds];
  return seedsFromPicture(setWildcard(next, slot, hunt.abbr, records), records);
}
