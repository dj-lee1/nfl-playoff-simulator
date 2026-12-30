import {
  cloneScenario,
  defaultScenario,
  emptyPicks,
  sanitizeScenario,
  type BracketPicks,
  type ConferencePicks,
  type Scenario,
  type WcSlot,
} from "./engine";
import { defaultRecords, type TeamRecord } from "./standings";
import { DEFAULT_SEEDS, TEAMS, isValidSeedList, type Conference } from "./teams";

const WC_SLOTS: WcSlot[] = ["27", "36", "45"];

function encodeConferencePicks(picks: ConferencePicks): string[] {
  return [
    picks.wc["27"] ?? "",
    picks.wc["36"] ?? "",
    picks.wc["45"] ?? "",
    picks.divOne ?? "",
    picks.divOther ?? "",
    picks.champ ?? "",
  ];
}

function decodeConferencePicks(parts: string[]): ConferencePicks {
  const picks: ConferencePicks = {
    wc: {},
    divOne: parts[3] || null,
    divOther: parts[4] || null,
    champ: parts[5] || null,
  };
  WC_SLOTS.forEach((slot, index) => {
    if (parts[index]) picks.wc[slot] = parts[index];
  });
  return picks;
}

function seedsDiffer(conference: Conference, seeds: string[]): boolean {
  return seeds.join(".") !== DEFAULT_SEEDS[conference].join(".");
}

function picksDiffer(picks: BracketPicks): boolean {
  const encoded = [
    ...encodeConferencePicks(picks.AFC),
    ...encodeConferencePicks(picks.NFC),
    picks.superBowl ?? "",
  ];
  return encoded.some(Boolean);
}

export function encodeScenario(scenario: Scenario): string {
  const clean = sanitizeScenario(scenario);
  const params = new URLSearchParams();
  if (seedsDiffer("AFC", clean.seeds.AFC)) {
    params.set("afc", clean.seeds.AFC.join("."));
  }
  if (seedsDiffer("NFC", clean.seeds.NFC)) {
    params.set("nfc", clean.seeds.NFC.join("."));
  }
  if (picksDiffer(clean.picks)) {
    const winners = [
      ...encodeConferencePicks(clean.picks.AFC),
      ...encodeConferencePicks(clean.picks.NFC),
      clean.picks.superBowl ?? "",
    ];
    params.set("w", winners.join("-"));
  }
  if (clean.superBowlScore) {
    params.set("score", `${clean.superBowlScore.winner}-${clean.superBowlScore.loser}`);
  }
  const defaults = defaultRecords();
  const changed = TEAMS.filter((team) => {
    const record = clean.records[team.abbr];
    const base = defaults[team.abbr];
    return (
      record &&
      (record.wins !== base.wins || record.losses !== base.losses || record.ties !== base.ties)
    );
  }).map((team) => {
    const record = clean.records[team.abbr];
    return `${team.abbr}:${record.wins}-${record.losses}-${record.ties}`;
  });
  if (changed.length > 0) params.set("rec", changed.join("_"));
  return params.toString();
}

export function scenarioPath(scenario: Scenario): string {
  const query = encodeScenario(scenario);
  return query ? `/?${query}` : "/";
}

function readParam(
  input: URLSearchParams | Record<string, string | string[] | undefined>,
  key: string,
): string | null {
  if (input instanceof URLSearchParams) {
    return input.get(key);
  }
  const value = input[key];
  if (Array.isArray(value)) return value[0] ?? null;
  return value ?? null;
}

function parseSeeds(conference: Conference, raw: string | null): string[] {
  if (!raw) return [...DEFAULT_SEEDS[conference]];
  const seeds = raw.split(".").map((part) => part.trim().toUpperCase());
  return isValidSeedList(conference, seeds) ? seeds : [...DEFAULT_SEEDS[conference]];
}

export function decodeScenario(
  input: URLSearchParams | Record<string, string | string[] | undefined> | string,
): Scenario {
  const params =
    typeof input === "string"
      ? new URLSearchParams(input.startsWith("?") ? input.slice(1) : input)
      : input;

  const scenario = defaultScenario();
  scenario.seeds.AFC = parseSeeds("AFC", readParam(params, "afc"));
  scenario.seeds.NFC = parseSeeds("NFC", readParam(params, "nfc"));

  const winners = readParam(params, "w");
  if (winners) {
    const parts = winners.split("-").map((part) => part.trim().toUpperCase());
    while (parts.length < 13) parts.push("");
    scenario.picks = {
      AFC: decodeConferencePicks(parts.slice(0, 6)),
      NFC: decodeConferencePicks(parts.slice(6, 12)),
      superBowl: parts[12] || null,
    };
  } else {
    scenario.picks = emptyPicks();
  }

  const records = readParam(params, "rec");
  if (records) {
    const next: Record<string, TeamRecord> = defaultRecords();
    for (const part of records.split("_")) {
      const [abbr, raw] = part.split(":");
      const [wins, losses, ties] = (raw ?? "").split("-").map(Number);
      if (
        next[abbr] &&
        Number.isInteger(wins) &&
        Number.isInteger(losses) &&
        Number.isInteger(ties)
      ) {
        next[abbr] = { wins, losses, ties };
      }
    }
    scenario.records = next;
  }

  const score = readParam(params, "score");
  if (score) {
    const [winnerRaw, loserRaw] = score.split("-");
    const winner = Number(winnerRaw);
    const loser = Number(loserRaw);
    if (Number.isInteger(winner) && Number.isInteger(loser)) {
      scenario.superBowlScore = { winner, loser };
    }
  }

  return sanitizeScenario(scenario);
}

export function scenariosEqual(a: Scenario, b: Scenario): boolean {
  return encodeScenario(a) === encodeScenario(b) &&
    a.seeds.AFC.join() === b.seeds.AFC.join() &&
    a.seeds.NFC.join() === b.seeds.NFC.join();
}

export function withDefaultSeeds(scenario: Scenario): Scenario {
  const next = cloneScenario(scenario);
  next.seeds = {
    AFC: [...DEFAULT_SEEDS.AFC],
    NFC: [...DEFAULT_SEEDS.NFC],
  };
  next.records = defaultRecords();
  return sanitizeScenario(next);
}
