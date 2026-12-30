import { describe, expect, it } from "vitest";
import { defaultScenario, setSeeds } from "../lib/engine";
import {
  pictureFromSeeds,
  seedsFromPicture,
  selectableDivisionTeams,
  setDivisionWinner,
  setWildcard,
  teamsInTheHunt,
  wildcardOptions,
} from "../lib/seeding";
import { DEFAULT_SEEDS, isValidSeedList } from "../lib/teams";

describe("seed editor picture", () => {
  it("reads the Dec 30 division winners and wild cards", () => {
    const afc = pictureFromSeeds("AFC", DEFAULT_SEEDS.AFC);
    expect(afc.divisionWinners).toEqual({
      East: "BUF",
      North: "CIN",
      South: "JAX",
      West: "DEN",
    });
    expect(afc.wildcards).toEqual(["KC", "PIT", "NE"]);
    expect(seedsFromPicture(afc)).toEqual(DEFAULT_SEEDS.AFC);
  });

  it("limits an open division dropdown to alive teams in that division", () => {
    expect(selectableDivisionTeams("AFC", "North").map((team) => team.abbr)).toEqual([
      "CIN",
      "PIT",
      "CLE",
    ]);
    expect(selectableDivisionTeams("AFC", "East").map((team) => team.abbr)).toEqual(["BUF"]);
    expect(selectableDivisionTeams("NFC", "West").map((team) => team.abbr)).toEqual(["SF"]);
    expect(selectableDivisionTeams("NFC", "East").map((team) => team.abbr)).toEqual(["NYG", "WAS"]);
  });

  it("keeps a clinched division winner locked", () => {
    const picture = pictureFromSeeds("AFC", DEFAULT_SEEDS.AFC);
    const next = setDivisionWinner("AFC", picture, "East", "NE");
    expect(next.divisionWinners.East).toBe("BUF");
    expect(seedsFromPicture(next)).toEqual(DEFAULT_SEEDS.AFC);
  });

  it("reseeds an open division and keeps clinched berths in the field", () => {
    const picture = pictureFromSeeds("AFC", DEFAULT_SEEDS.AFC);
    const next = setDivisionWinner("AFC", picture, "West", "KC");
    expect(next.divisionWinners.West).toBe("KC");
    const seeds = seedsFromPicture(next);
    expect(seeds).toContain("DEN");
    expect(seeds).toContain("BUF");
    expect(seeds).toContain("JAX");
    expect(seeds).not.toContain("MIA");
    expect(seeds.slice(0, 4)).toEqual(["BUF", "JAX", "CIN", "KC"]);
    expect(seeds.slice(4)).toEqual(["DEN", "PIT", "NE"]);
  });

  it("sorts wild card choices by record and excludes eliminated teams", () => {
    const picture = pictureFromSeeds("NFC", DEFAULT_SEEDS.NFC);
    const options = wildcardOptions("NFC", picture, "MIN").map((team) => team.abbr);
    expect(options[0]).toBe("MIN");
    expect(options).toContain("GB");
    expect(options).toContain("LAR");
    expect(options).toContain("WAS");
    expect(options).not.toContain("DET");
    expect(options).not.toContain("SF");
    expect(wildcardOptions("NFC", picture, "DET").map((team) => team.abbr)).toEqual(["DET"]);
  });

  it("swaps an open wild card and refuses to drop a clinched berth", () => {
    const picture = pictureFromSeeds("AFC", DEFAULT_SEEDS.AFC);
    const next = setWildcard(picture, 2, "CLE");
    expect(next.wildcards).toEqual(["KC", "PIT", "CLE"]);
    expect(seedsFromPicture(next).slice(4)).toEqual(["KC", "PIT", "CLE"]);

    const nfc = pictureFromSeeds("NFC", DEFAULT_SEEDS.NFC);
    const blocked = setWildcard(nfc, nfc.wildcards.indexOf("DET"), "GB");
    expect(blocked.wildcards).toContain("DET");
    expect(blocked.wildcards).not.toContain("GB");
  });

  it("rejects eliminated teams and missing clinched berths", () => {
    expect(isValidSeedList("AFC", ["BUF", "DEN", "JAX", "CIN", "KC", "PIT", "MIA"])).toBe(false);
    expect(isValidSeedList("AFC", ["NE", "DEN", "JAX", "CIN", "KC", "PIT", "CLE"])).toBe(false);
    expect(isValidSeedList("NFC", ["SF", "CHI", "CAR", "NYG", "MIN", "SEA", "GB"])).toBe(false);
    expect(isValidSeedList("AFC", ["BUF", "DEN", "JAX", "CIN", "KC", "PIT", "CLE"])).toBe(true);

    const reset = setSeeds(defaultScenario(), "AFC", [
      "BUF",
      "DEN",
      "JAX",
      "CIN",
      "KC",
      "PIT",
      "NYJ",
    ]);
    expect(reset.seeds.AFC).toEqual(DEFAULT_SEEDS.AFC);
  });

  it("lists only still-alive teams outside the field, winningest first", () => {
    expect(teamsInTheHunt("AFC", DEFAULT_SEEDS.AFC).map((team) => team.abbr)).toEqual(["CLE"]);
    expect(teamsInTheHunt("NFC", DEFAULT_SEEDS.NFC).map((team) => team.abbr)).toEqual([
      "GB",
      "LAR",
      "WAS",
    ]);
  });
});
