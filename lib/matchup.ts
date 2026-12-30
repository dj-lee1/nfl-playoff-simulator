import type { MatchupView, SideView } from "./engine";
import { getTeam } from "./teams";

export type SiteRole = "home" | "away" | "neutral" | null;

export interface DisplaySide {
  view: SideView;
  role: SiteRole;
}

export function homeAbbr(game: MatchupView): string | null {
  if (game.round === "sb" || !game.hostKnown || game.homeHosts === null) return null;
  return game.homeHosts ? game.home.abbr : game.away.abbr;
}

export function matchupCaption(game: MatchupView): string {
  if (game.round === "sb") return "Neutral site";
  const home = homeAbbr(game);
  if (home) {
    const team = getTeam(home);
    return `Home: ${team.city} ${team.nickname}`;
  }
  return game.note ?? "Home team TBD";
}

export function displaySides(game: MatchupView): [DisplaySide, DisplaySide] {
  if (game.round === "sb") {
    return [
      { view: game.home, role: "neutral" },
      { view: game.away, role: "neutral" },
    ];
  }

  if (game.hostKnown && game.homeHosts === true) {
    return [
      { view: game.away, role: "away" },
      { view: game.home, role: "home" },
    ];
  }

  if (game.hostKnown && game.homeHosts === false) {
    return [
      { view: game.home, role: "away" },
      { view: game.away, role: "home" },
    ];
  }

  return [
    { view: game.away, role: null },
    { view: game.home, role: null },
  ];
}
