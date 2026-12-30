"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { ConferenceBracket } from "@/components/ConferenceBracket";
import { FullBracket } from "@/components/FullBracket";
import { RecordsProvider } from "@/components/records";
import { ScenariosModal } from "@/components/ScenariosModal";
import { SeedPanel } from "@/components/SeedPanel";
import { SuperBowlCeremony } from "@/components/SuperBowlCeremony";
import { SuperBowlFeature } from "@/components/SuperBowlFeature";
import {
  applyChaos,
  applyChalk,
  applyPick,
  applyBracketPicture,
  applyRandom,
  buildBracket,
  defaultScenario,
  setSeeds,
  setSuperBowlScore,
  type Scenario,
} from "@/lib/engine";
import { recordsFromStandings, seedBoth, type GamePicks } from "@/lib/standings";
import { encodeScenario, withDefaultSeeds } from "@/lib/scenario";
import { getTeam, STANDINGS_AS_OF, type Conference } from "@/lib/teams";

type BracketTab = "All" | "NFC" | "AFC";
type ShareState = "idle" | "copied" | "failed" | "shared";

function subscribeTheme(onStoreChange: () => void) {
  const observer = new MutationObserver(onStoreChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
}

function getDarkSnapshot() {
  return document.documentElement.classList.contains("dark");
}

function getServerDarkSnapshot() {
  return false;
}

interface PlayoffAppProps {
  initial: Scenario;
  syncUrl?: boolean;
}

export function PlayoffApp({ initial, syncUrl = true }: PlayoffAppProps) {
  const [scenario, setScenario] = useState<Scenario>(initial);
  const [seedsOpen, setSeedsOpen] = useState(false);
  const [scenariosOpen, setScenariosOpen] = useState(false);
  const [tab, setTab] = useState<BracketTab>("All");
  const [shareState, setShareState] = useState<ShareState>("idle");
  const [ceremonyOpen, setCeremonyOpen] = useState(
    Boolean(initial.picks.superBowl && !initial.superBowlScore),
  );
  const dark = useSyncExternalStore(subscribeTheme, getDarkSnapshot, getServerDarkSnapshot);

  const bracket = useMemo(() => buildBracket(scenario), [scenario]);
  const scoreLabel = scenario.superBowlScore
    ? `${scenario.superBowlScore.winner}-${scenario.superBowlScore.loser}`
    : null;

  useEffect(() => {
    if (!syncUrl) return;
    const query = encodeScenario(scenario);
    const next = query ? `/?${query}` : "/";
    const current = `${window.location.pathname}${window.location.search}`;
    if (current !== next) {
      window.history.replaceState(null, "", next);
    }
  }, [scenario, syncUrl]);

  useEffect(() => {
    if (shareState === "idle") return;
    const timer = window.setTimeout(() => setShareState("idle"), 2200);
    return () => window.clearTimeout(timer);
  }, [shareState]);

  function pick(gameId: string, abbr: string | null) {
    setScenario((current) => applyPick(current, gameId, abbr));
    if (gameId === "SB") setCeremonyOpen(Boolean(abbr));
  }

  function scenarioUrl() {
    const query = encodeScenario(scenario);
    return `${window.location.origin}${query ? `/?${query}` : "/"}`;
  }

  async function shareScenario() {
    try {
      await navigator.clipboard.writeText(scenarioUrl());
      setShareState("copied");
    } catch {
      setShareState("failed");
    }
  }

  async function shareWithFriends() {
    const url = scenarioUrl();
    const winner = scenario.picks.superBowl ? getTeam(scenario.picks.superBowl) : null;
    const loserAbbr =
      winner && bracket.superBowl.home.abbr === winner.abbr
        ? bracket.superBowl.away.abbr
        : bracket.superBowl.home.abbr;
    const loser = loserAbbr ? getTeam(loserAbbr) : null;
    const score = scenario.superBowlScore
      ? ` ${scenario.superBowlScore.winner}-${scenario.superBowlScore.loser}`
      : "";
    const text =
      winner && loser
        ? `I picked the ${winner.city} ${winner.nickname} to beat the ${loser.city} ${loser.nickname}${score} in Super Bowl LXI.`
        : "Make your NFL playoff bracket on PlayoffPath.";

    try {
      if (navigator.share) {
        await navigator.share({ title: "My Super Bowl LXI pick", text, url });
        setShareState("shared");
        return;
      }
      await navigator.clipboard.writeText(`${text} ${url}`);
      setShareState("copied");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setShareState("failed");
    }
  }

  function toggleTheme() {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("playoffpath-theme", next ? "dark" : "light");
  }

  const shareLabel =
    shareState === "copied" ? "Link copied" : shareState === "failed" ? "Copy failed" : "Share scenario";

  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b border-line bg-card">
        <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-3 px-3 py-3 sm:px-5">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="font-display text-[11px] tracking-[0.18em] text-muted uppercase">
                Road to Super Bowl LXI · {STANDINGS_AS_OF}
              </p>
              <h1 className="font-display text-3xl leading-none tracking-wide sm:text-4xl">PlayoffPath</h1>
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              className="btn btn-secondary shrink-0 whitespace-nowrap"
              aria-pressed={dark}
            >
              {dark ? "Light" : "Dark"}
            </button>
          </div>

          <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
            <div className="segmented" role="group" aria-label="Fill the bracket">
              <button
                type="button"
                onClick={() => {
                  const next = applyChalk(scenario);
                  setScenario(next);
                  setCeremonyOpen(Boolean(next.picks.superBowl));
                }}
              >
                Chalk
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = applyChaos(scenario);
                  setScenario(next);
                  setCeremonyOpen(Boolean(next.picks.superBowl));
                }}
              >
                Chaos
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = applyRandom(scenario);
                  setScenario(next);
                  setCeremonyOpen(Boolean(next.picks.superBowl));
                }}
              >
                Random
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-2" role="toolbar" aria-label="Bracket tools">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setScenario((current) => ({
                    ...defaultScenario(),
                    seeds: current.seeds,
                    records: current.records,
                  }));
                  setCeremonyOpen(false);
                }}
              >
                Reset picks
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                aria-expanded={seedsOpen}
                aria-controls="edit-seeds-panel"
                onClick={() => setSeedsOpen((open) => !open)}
              >
                {seedsOpen ? "Hide seeds" : "Edit seeds"}
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setScenariosOpen(true)}
              >
                Games & Scenarios
              </button>
              <button type="button" className="btn btn-primary" onClick={shareScenario}>
                {shareLabel}
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="sticky top-0 z-20 border-b border-line bg-paper/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-[1600px] items-center justify-between gap-3 px-3 py-2 sm:px-5">
          <div className="segmented" role="tablist" aria-label="Bracket view">
            {(["All", "NFC", "AFC"] as BracketTab[]).map((item) => (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={tab === item}
                className={tab === item ? "is-active" : ""}
                onClick={() => setTab(item)}
              >
                {item}
              </button>
            ))}
          </div>
          <p className="hidden text-xs text-muted sm:block">
            Away team on top, home team on the bottom.
          </p>
        </div>
      </div>

      <SeedPanel
        open={seedsOpen}
        scenario={scenario}
        onChangeSeeds={(conference: Conference, seeds: string[]) =>
          setScenario((current) => setSeeds(current, conference, seeds))
        }
        onReset={() => setScenario((current) => withDefaultSeeds(current))}
        onOpenScenarios={() => setScenariosOpen(true)}
        onCollapse={() => setSeedsOpen(false)}
      />

      <RecordsProvider records={scenario.records}>
      <main className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col gap-4 px-3 py-3 sm:px-5">
        {tab === "All" ? (
          <FullBracket
            bracket={bracket}
            scoreLabel={scoreLabel}
            onPick={pick}
            onOpenCeremony={() => setCeremonyOpen(true)}
          />
        ) : (
          <>
            <SuperBowlFeature
              game={bracket.superBowl}
              scoreLabel={scoreLabel}
              onPick={pick}
              onOpenCeremony={() => setCeremonyOpen(true)}
            />
            <ConferenceBracket
              bracket={tab === "AFC" ? bracket.AFC : bracket.NFC}
              onPick={pick}
              align={tab === "NFC" ? "right" : "left"}
            />
          </>
        )}
      </main>
      </RecordsProvider>

      <ScenariosModal
        open={scenariosOpen}
        onClose={() => setScenariosOpen(false)}
        onApply={(picks: GamePicks) => {
          setScenario((current) => applyBracketPicture(current, seedBoth(picks), recordsFromStandings(picks)));
          setScenariosOpen(false);
        }}
      />

      <SuperBowlCeremony
        key={`${scenario.picks.superBowl ?? "none"}-${scenario.superBowlScore?.winner ?? ""}-${scenario.superBowlScore?.loser ?? ""}`}
        open={ceremonyOpen}
        scenario={scenario}
        shareState={shareState}
        onClose={() => setCeremonyOpen(false)}
        onSaveScore={(winnerScore, loserScore) =>
          setScenario((current) => setSuperBowlScore(current, winnerScore, loserScore))
        }
        onShare={shareWithFriends}
      />
    </div>
  );
}
