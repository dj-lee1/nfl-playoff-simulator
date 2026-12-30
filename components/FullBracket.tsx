"use client";

import type { ReactNode } from "react";
import { ConferenceBracket } from "@/components/ConferenceBracket";
import { ByeCard, MatchupCard } from "@/components/MatchupCard";
import { SuperBowlFeature } from "@/components/SuperBowlFeature";
import type { FullBracket as FullBracketModel } from "@/lib/engine";

interface FullBracketProps {
  bracket: FullBracketModel;
  scoreLabel: string | null;
  onPick: (gameId: string, abbr: string | null) => void;
  onOpenCeremony: () => void;
}

function Column({
  title,
  emphasize = false,
  children,
  align = "start",
}: {
  title: string;
  emphasize?: boolean;
  children: ReactNode;
  align?: "start" | "center";
}) {
  return (
    <div className="flex min-w-[168px] flex-col gap-2">
      <h3
        className={`rounded-md px-2 py-1.5 text-center font-display text-[11px] tracking-[0.12em] uppercase ${
          emphasize ? "bg-[var(--host)] text-paper" : "bg-ink text-paper"
        }`}
      >
        {title}
      </h3>
      <div className={`flex flex-1 flex-col gap-2 ${align === "center" ? "justify-center" : ""}`}>
        {children}
      </div>
    </div>
  );
}

export function FullBracket({ bracket, scoreLabel, onPick, onOpenCeremony }: FullBracketProps) {
  const afc = bracket.AFC;
  const nfc = bracket.NFC;

  return (
    <div>
      <div className="mb-3 flex flex-col gap-1 text-xs leading-5 text-muted lg:flex-row lg:justify-between">
        <p>
          <span className="font-semibold text-ink">AFC. </span>
          {afc.reseedSummary}
        </p>
        <p className="lg:text-right">
          <span className="font-semibold text-ink">NFC. </span>
          {nfc.reseedSummary}
        </p>
      </div>

      <div className="hidden xl:block">
        <div className="overflow-x-auto pb-2">
          <div className="grid min-w-[1180px] grid-cols-7 gap-2">
            <Column title="AFC Wild Card">
              <ByeCard abbr={afc.bye.abbr} compact />
              {afc.wildCard.map((game) => (
                <MatchupCard key={game.id} game={game} onPick={onPick} compact />
              ))}
            </Column>
            <Column title="AFC Divisional" align="center">
              {afc.divisional.map((game) => (
                <MatchupCard key={game.id} game={game} onPick={onPick} compact />
              ))}
            </Column>
            <Column title="AFC Championship" align="center">
              <MatchupCard game={afc.championship} onPick={onPick} compact />
            </Column>
            <Column title="Super Bowl LXI" emphasize align="center">
              <SuperBowlFeature
                game={bracket.superBowl}
                scoreLabel={scoreLabel}
                onPick={onPick}
                onOpenCeremony={onOpenCeremony}
                variant="column"
                headingId="super-bowl-heading-column"
              />
            </Column>
            <Column title="NFC Championship" align="center">
              <MatchupCard game={nfc.championship} onPick={onPick} compact />
            </Column>
            <Column title="NFC Divisional" align="center">
              {nfc.divisional.map((game) => (
                <MatchupCard key={game.id} game={game} onPick={onPick} compact />
              ))}
            </Column>
            <Column title="NFC Wild Card">
              <ByeCard abbr={nfc.bye.abbr} compact />
              {nfc.wildCard.map((game) => (
                <MatchupCard key={game.id} game={game} onPick={onPick} compact />
              ))}
            </Column>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-5 xl:hidden">
        <SuperBowlFeature
          game={bracket.superBowl}
          scoreLabel={scoreLabel}
          onPick={onPick}
          onOpenCeremony={onOpenCeremony}
          headingId="super-bowl-heading-stacked"
        />
        <ConferenceBracket bracket={afc} onPick={onPick} compact showSummary={false} />
        <ConferenceBracket bracket={nfc} onPick={onPick} align="right" compact showSummary={false} />
      </div>
    </div>
  );
}
