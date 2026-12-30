import { describe, expect, it } from "vitest";
import {
  applyChaos,
  applyChalk,
  applyPick,
  buildBracket,
  championPath,
  defaultScenario,
  sanitizeScenario,
  setSeeds,
  setSuperBowlScore,
  type Scenario,
  type WcSlot,
} from "../lib/engine";
import { decodeScenario, encodeScenario } from "../lib/scenario";
import { DEFAULT_SEEDS, TEAMS } from "../lib/teams";

function withWildCard(
  scenario: Scenario,
  conference: "AFC" | "NFC",
  winners: Record<WcSlot, string>,
): Scenario {
  let next = scenario;
  (Object.keys(winners) as WcSlot[]).forEach((slot) => {
    next = applyPick(next, `${conference}-WC-${slot}`, winners[slot]);
  });
  return next;
}

const AFC_COMBOS: Array<{
  name: string;
  winners: Record<WcSlot, string>;
  oneOpponent: string;
  otherHome: string;
  otherAway: string;
}> = [
  {
    name: "chalk: 2, 3, 4 advance",
    winners: { "27": "DEN", "36": "JAX", "45": "CIN" },
    oneOpponent: "CIN",
    otherHome: "DEN",
    otherAway: "JAX",
  },
  {
    name: "7 wins, 3 and 4 advance",
    winners: { "27": "NE", "36": "JAX", "45": "CIN" },
    oneOpponent: "NE",
    otherHome: "JAX",
    otherAway: "CIN",
  },
  {
    name: "6 wins, 2 and 4 advance",
    winners: { "27": "DEN", "36": "PIT", "45": "CIN" },
    oneOpponent: "PIT",
    otherHome: "DEN",
    otherAway: "CIN",
  },
  {
    name: "5 wins, 2 and 3 advance",
    winners: { "27": "DEN", "36": "JAX", "45": "KC" },
    oneOpponent: "KC",
    otherHome: "DEN",
    otherAway: "JAX",
  },
  {
    name: "7 and 6 win, 4 advances",
    winners: { "27": "NE", "36": "PIT", "45": "CIN" },
    oneOpponent: "NE",
    otherHome: "CIN",
    otherAway: "PIT",
  },
  {
    name: "7 and 5 win, 3 advances",
    winners: { "27": "NE", "36": "JAX", "45": "KC" },
    oneOpponent: "NE",
    otherHome: "JAX",
    otherAway: "KC",
  },
  {
    name: "6 and 5 win, 2 advances",
    winners: { "27": "DEN", "36": "PIT", "45": "KC" },
    oneOpponent: "PIT",
    otherHome: "DEN",
    otherAway: "KC",
  },
  {
    name: "chaos: 7, 6, and 5 advance",
    winners: { "27": "NE", "36": "PIT", "45": "KC" },
    oneOpponent: "NE",
    otherHome: "KC",
    otherAway: "PIT",
  },
];

describe("team data", () => {
  it("includes all 32 NFL teams", () => {
    expect(TEAMS).toHaveLength(32);
    expect(new Set(TEAMS.map((team) => team.abbr)).size).toBe(32);
  });

  it("loads the Dec 30, 2026 playoff seeds", () => {
    expect(DEFAULT_SEEDS.AFC).toEqual(["BUF", "DEN", "JAX", "CIN", "KC", "PIT", "NE"]);
    expect(DEFAULT_SEEDS.NFC).toEqual(["SF", "CHI", "CAR", "NYG", "DET", "MIN", "SEA"]);
  });
});

describe("wild card hosting", () => {
  it("gives the 1 seed a bye and sets 2/7, 3/6, 4/5", () => {
    const bracket = buildBracket(defaultScenario());
    expect(bracket.AFC.bye.abbr).toBe("BUF");
    expect(bracket.AFC.wildCard.map((game) => [game.home.abbr, game.away.abbr])).toEqual([
      ["DEN", "NE"],
      ["JAX", "PIT"],
      ["CIN", "KC"],
    ]);
    expect(bracket.NFC.wildCard.map((game) => [game.home.abbr, game.away.abbr])).toEqual([
      ["CHI", "SEA"],
      ["CAR", "MIN"],
      ["NYG", "DET"],
    ]);
  });
});

describe("divisional re-seeding", () => {
  it.each(AFC_COMBOS)("$name", ({ winners, oneOpponent, otherHome, otherAway }) => {
    const scenario = withWildCard(defaultScenario(), "AFC", winners);
    const div = buildBracket(scenario).AFC.divisional;
    expect(div[0].home.abbr).toBe("BUF");
    expect(div[0].away.abbr).toBe(oneOpponent);
    expect(div[0].homeHosts).toBe(true);
    expect(div[1].home.abbr).toBe(otherHome);
    expect(div[1].away.abbr).toBe(otherAway);
    expect(div[1].homeHosts).toBe(true);
  });

  it("re-seeds the NFC the same way for every wild card combination", () => {
    const nfcSeeds = DEFAULT_SEEDS.NFC;
    const pairs: Array<[WcSlot, string, string]> = [
      ["27", nfcSeeds[1], nfcSeeds[6]],
      ["36", nfcSeeds[2], nfcSeeds[5]],
      ["45", nfcSeeds[3], nfcSeeds[4]],
    ];

    for (let mask = 0; mask < 8; mask += 1) {
      const winners = {} as Record<WcSlot, string>;
      pairs.forEach(([slot, favorite, underdog], index) => {
        winners[slot] = mask & (1 << index) ? underdog : favorite;
      });
      const scenario = withWildCard(defaultScenario(), "NFC", winners);
      const advanced = [winners["27"], winners["36"], winners["45"]].sort(
        (a, b) => nfcSeeds.indexOf(a) - nfcSeeds.indexOf(b),
      );
      const div = buildBracket(scenario).NFC.divisional;
      expect(div[0].home.abbr).toBe("SF");
      expect(div[0].away.abbr).toBe(advanced[2]);
      expect(div[1].home.abbr).toBe(advanced[0]);
      expect(div[1].away.abbr).toBe(advanced[1]);
    }
  });
});

describe("partial picks", () => {
  it("locks #1 against #7 as soon as the 7 seed wins", () => {
    const scenario = applyPick(defaultScenario(), "AFC-WC-27", "NE");
    const bracket = buildBracket(scenario).AFC;
    expect(bracket.divisional[0].home.abbr).toBe("BUF");
    expect(bracket.divisional[0].away.abbr).toBe("NE");
    expect(bracket.divisional[0].ready).toBe(true);
    expect(bracket.reseedSummary).toContain("#7");
    expect(bracket.divisional[1].ready).toBe(false);
    expect(bracket.divisional[1].home.pendingLabel || bracket.divisional[1].away.pendingLabel).toBeTruthy();
  });

  it("does not lock the #1 opponent when only the 2 seed has advanced", () => {
    const scenario = applyPick(defaultScenario(), "AFC-WC-27", "DEN");
    const div = buildBracket(scenario).AFC.divisional[0];
    expect(div.away.abbr).toBeNull();
    // JAX cannot be the lowest remaining seed once Denver has advanced:
    // the 4/5 winner is always seeded worse than Jacksonville.
    expect(div.away.possibles.map((team) => team.abbr).sort()).toEqual(
      ["CIN", "KC", "PIT"].sort(),
    );
  });

  it("locks #1 against #6 once #2 and #6 have both advanced", () => {
    let scenario = applyPick(defaultScenario(), "AFC-WC-27", "DEN");
    scenario = applyPick(scenario, "AFC-WC-36", "PIT");
    const div = buildBracket(scenario).AFC.divisional[0];
    expect(div.away.abbr).toBe("PIT");
    expect(div.ready).toBe(true);
  });

  it("shows the other divisional game once both non-7 wild card winners are known and #7 advanced", () => {
    let scenario = applyPick(defaultScenario(), "AFC-WC-27", "NE");
    scenario = applyPick(scenario, "AFC-WC-36", "JAX");
    scenario = applyPick(scenario, "AFC-WC-45", "KC");
    const div = buildBracket(scenario).AFC.divisional;
    expect(div[0].away.abbr).toBe("NE");
    expect(div[1].home.abbr).toBe("JAX");
    expect(div[1].away.abbr).toBe("KC");
  });
});

describe("downstream invalidation", () => {
  it("keeps a still-valid divisional pick and clears only broken later picks", () => {
    let scenario = withWildCard(defaultScenario(), "AFC", {
      "27": "DEN",
      "36": "JAX",
      "45": "CIN",
    });
    scenario = applyPick(scenario, "AFC-DIV-1", "BUF");
    scenario = applyPick(scenario, "AFC-DIV-2", "DEN");
    scenario = applyPick(scenario, "AFC-CONF", "BUF");

    scenario = applyPick(scenario, "AFC-WC-27", "NE");
    const picks = scenario.picks.AFC;
    const bracket = buildBracket(scenario).AFC;

    expect(bracket.divisional[0].away.abbr).toBe("NE");
    expect(picks.divOne).toBe("BUF");
    expect(picks.divOther).toBeNull();
    expect(picks.champ).toBeNull();
    expect(bracket.divisional[1].home.abbr).toBe("JAX");
    expect(bracket.divisional[1].away.abbr).toBe("CIN");
  });

  it("clears a divisional pick when that team is no longer in the matchup", () => {
    let scenario = withWildCard(defaultScenario(), "AFC", {
      "27": "DEN",
      "36": "JAX",
      "45": "CIN",
    });
    scenario = applyPick(scenario, "AFC-DIV-1", "CIN");
    scenario = applyPick(scenario, "AFC-WC-45", "KC");
    expect(scenario.picks.AFC.divOne).toBeNull();
    expect(buildBracket(scenario).AFC.divisional[0].away.abbr).toBe("KC");
  });

  it("clears a wild card pick when that team is removed from the seed", () => {
    let scenario = applyPick(defaultScenario(), "AFC-WC-27", "NE");
    scenario = setSeeds(scenario, "AFC", ["BUF", "DEN", "JAX", "CIN", "KC", "PIT", "CLE"]);
    expect(scenario.picks.AFC.wc["27"]).toBeUndefined();
    expect(buildBracket(scenario).AFC.wildCard[0].away.abbr).toBe("CLE");
  });
});

describe("conference championship and Super Bowl", () => {
  it("lets the higher remaining seed host the conference championship", () => {
    let scenario = withWildCard(defaultScenario(), "AFC", {
      "27": "NE",
      "36": "PIT",
      "45": "KC",
    });
    scenario = applyPick(scenario, "AFC-DIV-1", "NE");
    scenario = applyPick(scenario, "AFC-DIV-2", "PIT");
    const title = buildBracket(scenario).AFC.championship;
    expect(title.home.abbr).toBe("PIT");
    expect(title.away.abbr).toBe("NE");
    expect(title.homeHosts).toBe(true);
  });

  it("places conference champions in a neutral Super Bowl", () => {
    const scenario = applyChalk(defaultScenario());
    const bracket = buildBracket(scenario);
    expect(bracket.superBowl.home.abbr).toBe("BUF");
    expect(bracket.superBowl.away.abbr).toBe("SF");
    expect(bracket.superBowl.note).toBe("Neutral site");
    expect(bracket.champion).toBe("BUF");
  });

  it("builds a full champion path with seeds and sites", () => {
    const scenario = applyChalk(defaultScenario());
    const path = championPath(scenario);
    expect(path?.map((step) => step.round)).toEqual([
      "Wild Card",
      "Divisional",
      "AFC Championship",
      "Super Bowl LXI",
    ]);
    expect(path?.[0].site).toBe("bye");
    expect(path?.[1].opponent).toBe("CIN");
    expect(path?.[1].site).toBe("home");
    expect(path?.[3].site).toBe("neutral");
    expect(path?.[3].opponent).toBe("SF");
  });
});

describe("presets", () => {
  it("chalk advances every higher seed", () => {
    const scenario = applyChalk(defaultScenario());
    expect(scenario.picks.AFC.wc).toEqual({ "27": "DEN", "36": "JAX", "45": "CIN" });
    expect(scenario.picks.AFC.champ).toBe("BUF");
    expect(scenario.picks.NFC.champ).toBe("SF");
    expect(scenario.picks.superBowl).toBe("BUF");
  });

  it("chaos advances every lower seed and forces a #1 vs #7 divisional game", () => {
    const scenario = applyChaos(defaultScenario());
    expect(scenario.picks.AFC.wc).toEqual({ "27": "NE", "36": "PIT", "45": "KC" });
    const bracket = buildBracket(scenario);
    expect(bracket.AFC.divisional[0].away.abbr).toBe("NE");
    expect(bracket.AFC.divisional[1].home.abbr).toBe("KC");
    expect(bracket.AFC.divisional[1].away.abbr).toBe("PIT");
    expect(scenario.picks.superBowl).toBe("SEA");
  });
});

describe("url scenario round trip", () => {
  it("omits query params for the default picture", () => {
    expect(encodeScenario(defaultScenario())).toBe("");
  });

  it("round-trips custom seeds and picks", () => {
    let scenario = setSeeds(defaultScenario(), "AFC", [
      "BUF",
      "DEN",
      "JAX",
      "CIN",
      "KC",
      "PIT",
      "CLE",
    ]);
    scenario = applyChaos(scenario);
    const encoded = encodeScenario(scenario);
    expect(encoded).toContain("afc=");
    expect(encoded).toContain("w=");
    const decoded = decodeScenario(encoded);
    expect(decoded.seeds.AFC).toEqual(scenario.seeds.AFC);
    expect(decoded.seeds.NFC).toEqual(scenario.seeds.NFC);
    expect(decoded.picks).toEqual(scenario.picks);
  });

  it("round-trips a Super Bowl score prediction", () => {
    let scenario = applyChalk(defaultScenario());
    scenario = setSuperBowlScore(scenario, 27, 24);
    const encoded = encodeScenario(scenario);
    expect(encoded).toContain("score=27-24");
    const decoded = decodeScenario(encoded);
    expect(decoded.picks.superBowl).toBe("BUF");
    expect(decoded.superBowlScore).toEqual({ winner: 27, loser: 24 });
  });

  it("drops a score when the Super Bowl winner is cleared", () => {
    let scenario = applyChalk(defaultScenario());
    scenario = setSuperBowlScore(scenario, 31, 17);
    scenario = applyPick(scenario, "SB", null);
    expect(scenario.superBowlScore).toBeNull();
  });

  it("drops invalid winners and unknown seeds", () => {
    const decoded = decodeScenario("afc=NOPE&w=NE-XXX-CIN-BUF------SF");
    expect(decoded.seeds.AFC).toEqual(DEFAULT_SEEDS.AFC);
    expect(decoded.picks.AFC.wc["27"]).toBe("NE");
    expect(decoded.picks.AFC.wc["36"]).toBeUndefined();
    expect(decoded.picks.AFC.divOne).toBe("BUF");
  });

  it("sanitizes a manually corrupted scenario", () => {
    const scenario = defaultScenario();
    scenario.picks.AFC.wc["27"] = "SF";
    scenario.picks.superBowl = "BUF";
    const clean = sanitizeScenario(scenario);
    expect(clean.picks.AFC.wc["27"]).toBeUndefined();
    expect(clean.picks.superBowl).toBeNull();
  });
});
