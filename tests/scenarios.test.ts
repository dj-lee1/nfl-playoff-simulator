import { describe, expect, it } from "vitest";
import { solveTeamPaths } from "../lib/paths";
import { dropTeamOnSlot, selectableDivisionTeams } from "../lib/seeding";
import {
  gamesForWeek,
  recordsFromStandings,
  seedBoth,
  seedConference,
} from "../lib/standings";
import { DEFAULT_SEEDS } from "../lib/teams";

describe("December 30 picture", () => {
  it("lets Washington be selected in the open NFC East", () => {
    expect(selectableDivisionTeams("NFC", "East").map((team) => team.abbr)).toEqual(["NYG", "WAS"]);
  });

  it("recomputes the default seeds from completed games", () => {
    expect(seedBoth({})).toEqual(DEFAULT_SEEDS);
  });
});

describe("drag and drop re-indexing", () => {
  it("drops Washington onto the NFC East and re-seeds the conference", () => {
    const next = dropTeamOnSlot("NFC", DEFAULT_SEEDS.NFC, "WAS", {
      type: "division",
      division: "East",
    });
    expect(next.slice(0, 4)).toContain("WAS");
    expect(next).toContain("DET");
    expect(next).not.toContain("DAL");
    expect(next).toHaveLength(7);
  });

  it("drops Cleveland into an AFC wild card and keeps clinched berths", () => {
    const next = dropTeamOnSlot("AFC", DEFAULT_SEEDS.AFC, "CLE", {
      type: "wildcard",
      index: 2,
    });
    expect(next).toContain("CLE");
    expect(next).toContain("BUF");
    expect(next).toContain("DEN");
    expect(next).toContain("JAX");
    expect(next).not.toContain("NE");
  });

  it("blocks eliminated teams and keeps a clinched division winner in place", () => {
    expect(
      dropTeamOnSlot("NFC", DEFAULT_SEEDS.NFC, "DAL", { type: "division", division: "East" }),
    ).toEqual(DEFAULT_SEEDS.NFC);
    expect(
      dropTeamOnSlot("AFC", DEFAULT_SEEDS.AFC, "NE", { type: "division", division: "East" }),
    ).toEqual(DEFAULT_SEEDS.AFC);
  });
});

describe("Week 17 and Week 18 standings", () => {
  it("lists the real remaining schedule", () => {
    expect(gamesForWeek(17).map((game) => `${game.away}@${game.home}`)).toEqual([
      "BAL@CIN",
      "WAS@JAX",
      "KC@LAC",
      "NO@ATL",
      "SEA@CAR",
      "IND@CLE",
      "NYG@DAL",
      "BUF@MIA",
      "MIN@NYJ",
      "LAR@TB",
      "PIT@TEN",
      "LV@ARI",
      "DET@CHI",
      "PHI@SF",
      "DEN@NE",
      "HOU@GB",
    ]);
    expect(gamesForWeek(18)).toHaveLength(16);
    expect(gamesForWeek(18)[0]).toMatchObject({ away: "NYJ", home: "BUF" });
    expect(gamesForWeek(18).at(-1)).toMatchObject({ away: "TEN", home: "HOU" });
  });

  it("keeps Chicago ahead of Detroit until Detroit wins the rematch", () => {
    expect(seedConference("NFC", {})[1]).toBe("CHI");
    expect(seedConference("NFC", { "W17-DET-CHI": "away" })[1]).toBe("DET");
  });

  it("keeps Denver ahead of Jacksonville on the head-to-head tiebreaker", () => {
    expect(seedBoth({}).AFC.slice(0, 3)).toEqual(["BUF", "DEN", "JAX"]);
  });

  it("gives Washington the NFC East when the Commanders win out and the Giants slip", () => {
    const picks = {
      "W17-WAS-JAX": "away" as const,
      "W18-DAL-WAS": "home" as const,
      "W17-NYG-DAL": "home" as const,
      "W18-PHI-NYG": "home" as const,
    };
    const records = recordsFromStandings(picks);
    expect(records.WAS).toEqual({ wins: 9, losses: 7, ties: 1 });
    expect(records.NYG).toEqual({ wins: 9, losses: 7, ties: 1 });
    expect(seedConference("NFC", picks).slice(0, 4)).toContain("WAS");
    expect(seedConference("NFC", picks).slice(0, 4)).not.toContain("NYG");
  });
});

describe("team paths", () => {
  it("explains the Commanders playoff and division paths", () => {
    for (const goal of [{ type: "playoffs" as const }, { type: "division" as const }]) {
      const paths = solveTeamPaths("WAS", goal);
      expect(paths.length).toBeGreaterThanOrEqual(2);
      expect(paths[0].summary).toContain("WAS wins both");
      expect(paths[0].summary).toContain("NYG loses at least 1");
      expect(paths[1].summary).toContain("WAS wins 1 of 2");
      expect(paths[1].summary).toContain("NYG loses both");
    }
  });

  it("returns a playoff path for Cleveland", () => {
    const paths = solveTeamPaths("CLE", { type: "playoffs" });
    expect(paths.length).toBeGreaterThan(0);
    expect(paths[0].summary).toContain("CLE wins both");
  });
});
