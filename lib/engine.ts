import { defaultRecords, type TeamRecord } from "./standings";
import {
  DEFAULT_SEEDS,
  getTeam,
  isValidSeedList,
  seedOf,
  type Conference,
} from "./teams";

export type WcSlot = "27" | "36" | "45";
export type RoundId = "wc" | "div" | "conf" | "sb";

export interface ConferenceSeeds {
  AFC: string[];
  NFC: string[];
}

export interface ConferencePicks {
  wc: Partial<Record<WcSlot, string>>;
  divOne: string | null;
  divOther: string | null;
  champ: string | null;
}

export interface BracketPicks {
  AFC: ConferencePicks;
  NFC: ConferencePicks;
  superBowl: string | null;
}

export interface SuperBowlScore {
  winner: number;
  loser: number;
}

export interface Scenario {
  seeds: ConferenceSeeds;
  picks: BracketPicks;
  superBowlScore: SuperBowlScore | null;
  records: Record<string, TeamRecord>;
}

export interface PossibleTeam {
  abbr: string;
  seed: number;
}

export interface SideView {
  abbr: string | null;
  seed: number | null;
  pendingLabel: string | null;
  possibles: PossibleTeam[];
  locked: boolean;
}

export interface MatchupView {
  id: string;
  conference: Conference | "SB";
  round: RoundId;
  label: string;
  home: SideView;
  away: SideView;
  winner: string | null;
  hostKnown: boolean;
  homeHosts: boolean | null;
  note: string | null;
  ready: boolean;
}

export interface ConferenceBracket {
  conference: Conference;
  seeds: string[];
  bye: { abbr: string; seed: 1 };
  wildCard: MatchupView[];
  divisional: MatchupView[];
  championship: MatchupView;
  champion: string | null;
  reseedSummary: string;
}

export interface FullBracket {
  AFC: ConferenceBracket;
  NFC: ConferenceBracket;
  superBowl: MatchupView;
  champion: string | null;
}

export interface PathStep {
  round: string;
  opponent: string | null;
  opponentSeed: number | null;
  site: "bye" | "home" | "road" | "neutral";
  result: "advanced" | "champion";
}

const WC_SLOTS: WcSlot[] = ["27", "36", "45"];

export function emptyConferencePicks(): ConferencePicks {
  return { wc: {}, divOne: null, divOther: null, champ: null };
}

export function emptyPicks(): BracketPicks {
  return {
    AFC: emptyConferencePicks(),
    NFC: emptyConferencePicks(),
    superBowl: null,
  };
}

export function defaultScenario(): Scenario {
  return {
    seeds: {
      AFC: [...DEFAULT_SEEDS.AFC],
      NFC: [...DEFAULT_SEEDS.NFC],
    },
    picks: emptyPicks(),
    superBowlScore: null,
    records: defaultRecords(),
  };
}

export function cloneScenario(scenario: Scenario): Scenario {
  return {
    seeds: {
      AFC: [...scenario.seeds.AFC],
      NFC: [...scenario.seeds.NFC],
    },
    picks: {
      AFC: {
        wc: { ...scenario.picks.AFC.wc },
        divOne: scenario.picks.AFC.divOne,
        divOther: scenario.picks.AFC.divOther,
        champ: scenario.picks.AFC.champ,
      },
      NFC: {
        wc: { ...scenario.picks.NFC.wc },
        divOne: scenario.picks.NFC.divOne,
        divOther: scenario.picks.NFC.divOther,
        champ: scenario.picks.NFC.champ,
      },
      superBowl: scenario.picks.superBowl,
    },
    superBowlScore: scenario.superBowlScore
      ? { ...scenario.superBowlScore }
      : null,
    records: Object.fromEntries(
      Object.entries(scenario.records ?? defaultRecords()).map(([abbr, record]) => [
        abbr,
        { ...record },
      ]),
    ),
  };
}

function sideTeam(abbr: string, seeds: string[]): SideView {
  return {
    abbr,
    seed: seedOf(seeds, abbr),
    pendingLabel: null,
    possibles: [],
    locked: true,
  };
}

function sidePending(label: string, possibles: PossibleTeam[]): SideView {
  const unique = dedupePossibles(possibles);
  if (unique.length === 1) {
    return {
      abbr: unique[0].abbr,
      seed: unique[0].seed,
      pendingLabel: null,
      possibles: [],
      locked: true,
    };
  }
  return {
    abbr: null,
    seed: null,
    pendingLabel: label,
    possibles: unique,
    locked: false,
  };
}

function dedupePossibles(possibles: PossibleTeam[]): PossibleTeam[] {
  const seen = new Set<string>();
  const out: PossibleTeam[] = [];
  for (const item of possibles) {
    if (seen.has(item.abbr)) continue;
    seen.add(item.abbr);
    out.push(item);
  }
  return out.sort((a, b) => a.seed - b.seed);
}

export function wildCardTeams(seeds: string[], slot: WcSlot): [string, string] {
  if (slot === "27") return [seeds[1], seeds[6]];
  if (slot === "36") return [seeds[2], seeds[5]];
  return [seeds[3], seeds[4]];
}

function wcWinner(seeds: string[], picks: ConferencePicks, slot: WcSlot): string | null {
  const winner = picks.wc[slot];
  if (!winner) return null;
  const [home, away] = wildCardTeams(seeds, slot);
  return winner === home || winner === away ? winner : null;
}

interface ResolvedDivisional {
  oneOpponent: string;
  otherHome: string;
  otherAway: string;
}

function resolveDivisionalFromWinners(
  seeds: string[],
  winners: [string, string, string],
): ResolvedDivisional {
  const ranked = [...winners].sort((a, b) => seedOf(seeds, a) - seedOf(seeds, b));
  return {
    oneOpponent: ranked[2],
    otherHome: ranked[0],
    otherAway: ranked[1],
  };
}

function enumerateWildCardOutcomes(
  seeds: string[],
  picks: ConferencePicks,
): Array<[string, string, string]> {
  const options = WC_SLOTS.map((slot) => {
    const winner = wcWinner(seeds, picks, slot);
    if (winner) return [winner];
    return [...wildCardTeams(seeds, slot)];
  });

  const outcomes: Array<[string, string, string]> = [];
  for (const a of options[0]) {
    for (const b of options[1]) {
      for (const c of options[2]) {
        outcomes.push([a, b, c]);
      }
    }
  }
  return outcomes;
}

function hostFlags(
  seeds: string[],
  home: SideView,
  away: SideView,
): { hostKnown: boolean; homeHosts: boolean | null } {
  if (home.abbr && away.abbr) {
    const homeSeed = seedOf(seeds, home.abbr);
    const awaySeed = seedOf(seeds, away.abbr);
    return { hostKnown: true, homeHosts: homeSeed < awaySeed };
  }
  if (home.abbr && away.possibles.length > 0) {
    const homeSeed = seedOf(seeds, home.abbr);
    const allWorse = away.possibles.every((team) => team.seed > homeSeed);
    const allBetter = away.possibles.every((team) => team.seed < homeSeed);
    if (allWorse) return { hostKnown: true, homeHosts: true };
    if (allBetter) return { hostKnown: true, homeHosts: false };
  }
  if (away.abbr && home.possibles.length > 0) {
    const awaySeed = seedOf(seeds, away.abbr);
    const allWorse = home.possibles.every((team) => team.seed > awaySeed);
    const allBetter = home.possibles.every((team) => team.seed < awaySeed);
    if (allWorse) return { hostKnown: true, homeHosts: false };
    if (allBetter) return { hostKnown: true, homeHosts: true };
  }
  return { hostKnown: false, homeHosts: null };
}

function buildDivisionalSides(
  conference: Conference,
  seeds: string[],
  picks: ConferencePicks,
): { one: MatchupView; other: MatchupView; summary: string } {
  const outcomes = enumerateWildCardOutcomes(seeds, picks);
  const resolved = outcomes.map((winners) => resolveDivisionalFromWinners(seeds, winners));

  const oneOpponents = dedupePossibles(
    resolved.map((item) => ({
      abbr: item.oneOpponent,
      seed: seedOf(seeds, item.oneOpponent),
    })),
  );

  const oneAway = sidePending("Lowest remaining seed", oneOpponents);
  const oneHome = sideTeam(seeds[0], seeds);
  const oneReady = Boolean(oneHome.abbr && oneAway.abbr);
  const oneWinner =
    oneReady && (picks.divOne === oneHome.abbr || picks.divOne === oneAway.abbr)
      ? picks.divOne
      : null;

  const otherPairs = resolved.map((item) => {
    const pair = [item.otherHome, item.otherAway].sort(
      (a, b) => seedOf(seeds, a) - seedOf(seeds, b),
    );
    return pair.join("|");
  });
  const uniquePairs = [...new Set(otherPairs)];

  let otherHome: SideView;
  let otherAway: SideView;

  if (uniquePairs.length === 1) {
    const [better, worse] = uniquePairs[0].split("|");
    otherHome = sideTeam(better, seeds);
    otherAway = sideTeam(worse, seeds);
  } else {
    const appearances = new Map<string, number>();
    for (const item of resolved) {
      for (const abbr of [item.otherHome, item.otherAway]) {
        appearances.set(abbr, (appearances.get(abbr) ?? 0) + 1);
      }
    }
    const always = [...appearances.entries()]
      .filter(([, count]) => count === resolved.length)
      .map(([abbr]) => abbr)
      .sort((a, b) => seedOf(seeds, a) - seedOf(seeds, b));

    const possibleOthers = dedupePossibles(
      resolved.flatMap((item) =>
        [item.otherHome, item.otherAway].map((abbr) => ({
          abbr,
          seed: seedOf(seeds, abbr),
        })),
      ),
    );

    if (always.length === 1) {
      const locked = always[0];
      const opponents = possibleOthers.filter((team) => team.abbr !== locked);
      const lockedSide = sideTeam(locked, seeds);
      const pendingSide = sidePending("Wild Card winner", opponents);
      if (pendingSide.abbr && seedOf(seeds, pendingSide.abbr) < seedOf(seeds, locked)) {
        otherHome = pendingSide;
        otherAway = lockedSide;
      } else {
        otherHome = lockedSide;
        otherAway = pendingSide;
      }
    } else if (always.length >= 2) {
      otherHome = sideTeam(always[0], seeds);
      otherAway = sideTeam(always[1], seeds);
    } else {
      otherHome = sidePending("Higher remaining seed", possibleOthers);
      otherAway = sidePending("Wild Card winner", possibleOthers);
    }
  }

  const otherReady = Boolean(otherHome.abbr && otherAway.abbr);
  const otherWinner =
    otherReady &&
    (picks.divOther === otherHome.abbr || picks.divOther === otherAway.abbr)
      ? picks.divOther
      : null;

  const oneHosts = hostFlags(seeds, oneHome, oneAway);
  const otherHosts = hostFlags(seeds, otherHome, otherAway);

  const seven = seeds[6];
  const sevenWon = wcWinner(seeds, picks, "27") === seven;
  let summary = "Re-seeded: #1 hosts the lowest remaining seed.";
  if (sevenWon && oneAway.abbr === seven) {
    summary = `Re-seeded: #7 ${getTeam(seven).nickname} won, so #1 hosts #7.`;
  } else if (oneAway.abbr) {
    summary = `Re-seeded: #1 hosts #${oneAway.seed} ${getTeam(oneAway.abbr).nickname}, the lowest remaining seed.`;
  } else if (oneOpponents.length > 0) {
    summary = `Re-seed pending: #1 will host the lowest remaining seed (${oneOpponents
      .map((team) => `#${team.seed}`)
      .join(", ")}).`;
  }

  const one: MatchupView = {
    id: `${conference}-DIV-1`,
    conference,
    round: "div",
    label: "Divisional",
    home: oneHome,
    away: oneAway,
    winner: oneWinner,
    hostKnown: true,
    homeHosts: true,
    note: oneAway.abbr
      ? `#1 hosts lowest remaining seed`
      : `#1 hosts lowest remaining seed`,
    ready: oneReady,
  };

  const other: MatchupView = {
    id: `${conference}-DIV-2`,
    conference,
    round: "div",
    label: "Divisional",
    home: otherHome,
    away: otherAway,
    winner: otherWinner,
    hostKnown: otherHosts.hostKnown,
    homeHosts: otherHosts.homeHosts,
    note: "Higher remaining seed hosts",
    ready: otherReady,
  };

  void oneHosts;

  return { one, other, summary };
}

function buildWildCard(
  conference: Conference,
  seeds: string[],
  picks: ConferencePicks,
): MatchupView[] {
  return WC_SLOTS.map((slot) => {
    const [homeAbbr, awayAbbr] = wildCardTeams(seeds, slot);
    const home = sideTeam(homeAbbr, seeds);
    const away = sideTeam(awayAbbr, seeds);
    const winner = wcWinner(seeds, picks, slot);
    return {
      id: `${conference}-WC-${slot}`,
      conference,
      round: "wc" as const,
      label: "Wild Card",
      home,
      away,
      winner,
      hostKnown: true,
      homeHosts: true,
      note: `#${home.seed} hosts #${away.seed}`,
      ready: true,
    };
  });
}

function buildChampionship(
  conference: Conference,
  seeds: string[],
  picks: ConferencePicks,
  divisional: MatchupView[],
): MatchupView {
  const winners = divisional.map((game) => game.winner);
  let home: SideView;
  let away: SideView;

  if (winners[0] && winners[1]) {
    const first = winners[0];
    const second = winners[1];
    if (seedOf(seeds, first) < seedOf(seeds, second)) {
      home = sideTeam(first, seeds);
      away = sideTeam(second, seeds);
    } else {
      home = sideTeam(second, seeds);
      away = sideTeam(first, seeds);
    }
  } else {
    home = winners[0]
      ? sideTeam(winners[0], seeds)
      : sidePending("Divisional winner", []);
    away = winners[1]
      ? sideTeam(winners[1], seeds)
      : sidePending("Divisional winner", []);
    if (home.abbr && !away.abbr) {
      // keep known winner visible; host decided when both arrive
    }
  }

  const ready = Boolean(home.abbr && away.abbr);
  const hosts = hostFlags(seeds, home, away);
  const winner =
    ready && (picks.champ === home.abbr || picks.champ === away.abbr) ? picks.champ : null;

  return {
    id: `${conference}-CONF`,
    conference,
    round: "conf",
    label: `${conference} Championship`,
    home,
    away,
    winner,
    hostKnown: hosts.hostKnown,
    homeHosts: hosts.homeHosts,
    note: "Higher remaining seed hosts",
    ready,
  };
}

export function buildConferenceBracket(
  conference: Conference,
  seeds: string[],
  picks: ConferencePicks,
): ConferenceBracket {
  const wildCard = buildWildCard(conference, seeds, picks);
  const div = buildDivisionalSides(conference, seeds, picks);
  const divisional = [div.one, div.other];
  const championship = buildChampionship(conference, seeds, picks, divisional);
  return {
    conference,
    seeds,
    bye: { abbr: seeds[0], seed: 1 },
    wildCard,
    divisional,
    championship,
    champion: championship.winner,
    reseedSummary: div.summary,
  };
}

export function buildBracket(scenario: Scenario): FullBracket {
  const AFC = buildConferenceBracket("AFC", scenario.seeds.AFC, scenario.picks.AFC);
  const NFC = buildConferenceBracket("NFC", scenario.seeds.NFC, scenario.picks.NFC);

  let home: SideView;
  let away: SideView;
  if (AFC.champion && NFC.champion) {
    home = {
      abbr: AFC.champion,
      seed: seedOf(scenario.seeds.AFC, AFC.champion),
      pendingLabel: null,
      possibles: [],
      locked: true,
    };
    away = {
      abbr: NFC.champion,
      seed: seedOf(scenario.seeds.NFC, NFC.champion),
      pendingLabel: null,
      possibles: [],
      locked: true,
    };
  } else {
    home = AFC.champion
      ? {
          abbr: AFC.champion,
          seed: seedOf(scenario.seeds.AFC, AFC.champion),
          pendingLabel: null,
          possibles: [],
          locked: true,
        }
      : sidePending("AFC Champion", []);
    away = NFC.champion
      ? {
          abbr: NFC.champion,
          seed: seedOf(scenario.seeds.NFC, NFC.champion),
          pendingLabel: null,
          possibles: [],
          locked: true,
        }
      : sidePending("NFC Champion", []);
  }

  const ready = Boolean(home.abbr && away.abbr);
  const winner =
    ready &&
    (scenario.picks.superBowl === home.abbr || scenario.picks.superBowl === away.abbr)
      ? scenario.picks.superBowl
      : null;

  return {
    AFC,
    NFC,
    superBowl: {
      id: "SB",
      conference: "SB",
      round: "sb",
      label: "Super Bowl LXI",
      home,
      away,
      winner,
      hostKnown: true,
      homeHosts: null,
      note: "Neutral site",
      ready,
    },
    champion: winner,
  };
}

function participants(game: MatchupView): string[] {
  return [game.home.abbr, game.away.abbr].filter((abbr): abbr is string => Boolean(abbr));
}

export function sanitizeScenario(scenario: Scenario): Scenario {
  const next = cloneScenario(scenario);

  for (const conference of ["AFC", "NFC"] as Conference[]) {
    if (!isValidSeedList(conference, next.seeds[conference])) {
      next.seeds[conference] = [...DEFAULT_SEEDS[conference]];
    }

    const seeds = next.seeds[conference];
    const picks = next.picks[conference];

    for (const slot of WC_SLOTS) {
      const winner = picks.wc[slot];
      if (!winner) continue;
      const [home, away] = wildCardTeams(seeds, slot);
      if (winner !== home && winner !== away) {
        delete picks.wc[slot];
      }
    }

    const bracket = buildConferenceBracket(conference, seeds, {
      ...picks,
      divOne: null,
      divOther: null,
      champ: null,
    });

    const oneTeams = participants(bracket.divisional[0]);
    if (!bracket.divisional[0].ready || !picks.divOne || !oneTeams.includes(picks.divOne)) {
      picks.divOne = null;
    }

    const otherTeams = participants(bracket.divisional[1]);
    if (
      !bracket.divisional[1].ready ||
      !picks.divOther ||
      !otherTeams.includes(picks.divOther)
    ) {
      picks.divOther = null;
    }

    const afterDiv = buildConferenceBracket(conference, seeds, picks);
    const confTeams = participants(afterDiv.championship);
    if (
      !afterDiv.championship.ready ||
      !picks.champ ||
      !confTeams.includes(picks.champ)
    ) {
      picks.champ = null;
    }
  }

  if (!next.records) next.records = defaultRecords();

  const full = buildBracket({
    seeds: next.seeds,
    picks: { ...next.picks, superBowl: null },
    superBowlScore: null,
    records: next.records,
  });
  const sbTeams = participants(full.superBowl);
  if (!full.superBowl.ready || !next.picks.superBowl || !sbTeams.includes(next.picks.superBowl)) {
    next.picks.superBowl = null;
  }

  if (!next.picks.superBowl || !isValidScore(next.superBowlScore)) {
    next.superBowlScore = null;
  }

  return next;
}

function isValidScore(score: SuperBowlScore | null): score is SuperBowlScore {
  if (!score) return false;
  return (
    Number.isInteger(score.winner) &&
    Number.isInteger(score.loser) &&
    score.winner > score.loser &&
    score.loser >= 0 &&
    score.winner <= 99
  );
}

export function setSuperBowlScore(
  scenario: Scenario,
  winnerScore: number,
  loserScore: number,
): Scenario {
  const next = cloneScenario(scenario);
  next.superBowlScore = { winner: winnerScore, loser: loserScore };
  return sanitizeScenario(next);
}

export function applyPick(
  scenario: Scenario,
  gameId: string,
  abbr: string | null,
): Scenario {
  const next = cloneScenario(scenario);

  if (gameId === "SB") {
    if (next.picks.superBowl !== abbr) next.superBowlScore = null;
    next.picks.superBowl = abbr;
    return sanitizeScenario(next);
  }

  const conference = gameId.startsWith("AFC") ? "AFC" : "NFC";
  const picks = next.picks[conference];

  if (gameId.includes("-WC-")) {
    const slot = gameId.slice(-2) as WcSlot;
    if (abbr) picks.wc[slot] = abbr;
    else delete picks.wc[slot];
  } else if (gameId.endsWith("-DIV-1")) {
    picks.divOne = abbr;
  } else if (gameId.endsWith("-DIV-2")) {
    picks.divOther = abbr;
  } else if (gameId.endsWith("-CONF")) {
    picks.champ = abbr;
  }

  return sanitizeScenario(next);
}

export function setSeeds(
  scenario: Scenario,
  conference: Conference,
  seeds: string[],
): Scenario {
  const next = cloneScenario(scenario);
  next.seeds[conference] = [...seeds];
  return sanitizeScenario(next);
}

export function applyBracketPicture(
  scenario: Scenario,
  seeds: ConferenceSeeds,
  records: Record<string, TeamRecord>,
): Scenario {
  const next = cloneScenario(scenario);
  next.seeds = {
    AFC: [...seeds.AFC],
    NFC: [...seeds.NFC],
  };
  next.records = Object.fromEntries(
    Object.entries(records).map(([abbr, record]) => [abbr, { ...record }]),
  );
  return sanitizeScenario(next);
}

function pickHigherSeed(seeds: string[], game: MatchupView): string | null {
  if (!game.home.abbr || !game.away.abbr) return null;
  return seedOf(seeds, game.home.abbr) < seedOf(seeds, game.away.abbr)
    ? game.home.abbr
    : game.away.abbr;
}

function pickLowerSeed(seeds: string[], game: MatchupView): string | null {
  if (!game.home.abbr || !game.away.abbr) return null;
  return seedOf(seeds, game.home.abbr) > seedOf(seeds, game.away.abbr)
    ? game.home.abbr
    : game.away.abbr;
}

function fillConference(
  scenario: Scenario,
  conference: Conference,
  chooser: (seeds: string[], game: MatchupView) => string | null,
): Scenario {
  let next = cloneScenario(scenario);
  next.picks[conference] = emptyConferencePicks();
  next.picks.superBowl = null;

  for (let step = 0; step < 6; step += 1) {
    const bracket = buildConferenceBracket(
      conference,
      next.seeds[conference],
      next.picks[conference],
    );
    const games = [...bracket.wildCard, ...bracket.divisional, bracket.championship];
    const open = games.find((game) => game.ready && !game.winner);
    if (!open) break;
    const winner = chooser(next.seeds[conference], open);
    if (!winner) break;
    next = applyPick(next, open.id, winner);
  }
  return next;
}

export function applyChalk(scenario: Scenario): Scenario {
  let next = fillConference(scenario, "AFC", pickHigherSeed);
  next = fillConference(next, "NFC", pickHigherSeed);
  const bracket = buildBracket(next);
  if (bracket.superBowl.home.abbr && bracket.superBowl.away.abbr) {
    const afcSeed = bracket.superBowl.home.seed ?? 99;
    const nfcSeed = bracket.superBowl.away.seed ?? 99;
    const winner =
      afcSeed < nfcSeed
        ? bracket.superBowl.home.abbr
        : nfcSeed < afcSeed
          ? bracket.superBowl.away.abbr
          : bracket.superBowl.home.abbr;
    next = applyPick(next, "SB", winner);
  }
  return next;
}

export function applyChaos(scenario: Scenario): Scenario {
  let next = fillConference(scenario, "AFC", pickLowerSeed);
  next = fillConference(next, "NFC", pickLowerSeed);
  const bracket = buildBracket(next);
  if (bracket.superBowl.home.abbr && bracket.superBowl.away.abbr) {
    const afcSeed = bracket.superBowl.home.seed ?? 0;
    const nfcSeed = bracket.superBowl.away.seed ?? 0;
    const winner =
      afcSeed > nfcSeed
        ? bracket.superBowl.home.abbr
        : nfcSeed > afcSeed
          ? bracket.superBowl.away.abbr
          : bracket.superBowl.away.abbr;
    next = applyPick(next, "SB", winner);
  }
  return next;
}

export function applyRandom(scenario: Scenario, random: () => number = Math.random): Scenario {
  const choose = (_seeds: string[], game: MatchupView) => {
    if (!game.home.abbr || !game.away.abbr) return null;
    return random() < 0.5 ? game.home.abbr : game.away.abbr;
  };
  let next = fillConference(scenario, "AFC", choose);
  next = fillConference(next, "NFC", choose);
  const bracket = buildBracket(next);
  if (bracket.superBowl.home.abbr && bracket.superBowl.away.abbr) {
    const winner =
      random() < 0.5 ? bracket.superBowl.home.abbr : bracket.superBowl.away.abbr;
    next = applyPick(next, "SB", winner);
  }
  return next;
}

export function championPath(scenario: Scenario): PathStep[] | null {
  const bracket = buildBracket(scenario);
  const champion = bracket.champion;
  if (!champion) return null;

  const conference: Conference = scenario.seeds.AFC.includes(champion) ? "AFC" : "NFC";
  const seeds = scenario.seeds[conference];
  const conf = bracket[conference];
  const steps: PathStep[] = [];
  const seed = seedOf(seeds, champion);

  if (seed === 1) {
    steps.push({
      round: "Wild Card",
      opponent: null,
      opponentSeed: null,
      site: "bye",
      result: "advanced",
    });
  } else {
    const wc = conf.wildCard.find(
      (game) => game.home.abbr === champion || game.away.abbr === champion,
    );
    if (wc) {
      const opponent = wc.home.abbr === champion ? wc.away.abbr : wc.home.abbr;
      const hosted = wc.home.abbr === champion;
      steps.push({
        round: "Wild Card",
        opponent,
        opponentSeed: opponent ? seedOf(seeds, opponent) : null,
        site: hosted ? "home" : "road",
        result: "advanced",
      });
    }
  }

  const div = conf.divisional.find(
    (game) => game.home.abbr === champion || game.away.abbr === champion,
  );
  if (div) {
    const opponent = div.home.abbr === champion ? div.away.abbr : div.home.abbr;
    const hosted =
      div.home.abbr === champion ? div.homeHosts !== false : div.homeHosts === false;
    steps.push({
      round: "Divisional",
      opponent,
      opponentSeed: opponent ? seedOf(seeds, opponent) : null,
      site: hosted ? "home" : "road",
      result: "advanced",
    });
  }

  const title = conf.championship;
  if (title.home.abbr === champion || title.away.abbr === champion) {
    const opponent = title.home.abbr === champion ? title.away.abbr : title.home.abbr;
    const hosted =
      title.home.abbr === champion ? title.homeHosts !== false : title.homeHosts === false;
    steps.push({
      round: `${conference} Championship`,
      opponent,
      opponentSeed: opponent ? seedOf(seeds, opponent) : null,
      site: hosted ? "home" : "road",
      result: "advanced",
    });
  }

  const sb = bracket.superBowl;
  const opponent = sb.home.abbr === champion ? sb.away.abbr : sb.home.abbr;
  steps.push({
    round: "Super Bowl LXI",
    opponent,
    opponentSeed: opponent
      ? seedOf(
          scenario.seeds.AFC.includes(opponent) ? scenario.seeds.AFC : scenario.seeds.NFC,
          opponent,
        )
      : null,
    site: "neutral",
    result: "champion",
  });

  return steps;
}

export function swapSeedTeam(
  seeds: string[],
  seedIndex: number,
  abbr: string,
): string[] {
  const next = [...seeds];
  const existing = next.indexOf(abbr);
  if (existing === seedIndex) return next;
  if (existing >= 0) {
    next[existing] = next[seedIndex];
  }
  next[seedIndex] = abbr;
  return next;
}

export function moveSeed(seeds: string[], from: number, to: number): string[] {
  if (to < 0 || to >= seeds.length || from === to) return [...seeds];
  const next = [...seeds];
  const [team] = next.splice(from, 1);
  next.splice(to, 0, team);
  return next;
}
