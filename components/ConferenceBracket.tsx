"use client";

import { ByeCard, MatchupCard } from "@/components/MatchupCard";
import type { ConferenceBracket as ConferenceBracketModel } from "@/lib/engine";

interface ConferenceBracketProps {
  bracket: ConferenceBracketModel;
  onPick: (gameId: string, abbr: string | null) => void;
  align?: "left" | "right";
  compact?: boolean;
  showSummary?: boolean;
}

export function ConferenceBracket({
  bracket,
  onPick,
  align = "left",
  compact = false,
  showSummary = true,
}: ConferenceBracketProps) {
  const columns = [
    {
      title: compact ? `${bracket.conference} Wild Card` : "Wild Card",
      kind: "wild",
      body: (
        <div className={`flex flex-col ${compact ? "gap-2" : "gap-3"}`}>
          <ByeCard abbr={bracket.bye.abbr} compact={compact} />
          {bracket.wildCard.map((game) => (
            <MatchupCard key={game.id} game={game} onPick={onPick} compact={compact} />
          ))}
        </div>
      ),
    },
    {
      title: compact ? `${bracket.conference} Divisional` : "Divisional",
      kind: "div",
      body: (
        <div className={`flex flex-col ${compact ? "gap-2" : "gap-3"}`}>
          {bracket.divisional.map((game) => (
            <MatchupCard key={game.id} game={game} onPick={onPick} compact={compact} />
          ))}
        </div>
      ),
    },
    {
      title: compact ? `${bracket.conference} Championship` : `${bracket.conference} title`,
      kind: "champ",
      body: <MatchupCard game={bracket.championship} onPick={onPick} compact={compact} />,
    },
  ];

  const ordered = align === "right" ? [...columns].reverse() : columns;

  return (
    <section aria-labelledby={`${bracket.conference}-heading`} className="min-w-0">
      {showSummary ? (
        <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <h2 id={`${bracket.conference}-heading`} className="font-display text-2xl tracking-wide">
            {bracket.conference}
          </h2>
          <p className="rounded-md border border-line bg-paper-2 px-3 py-2 text-xs leading-5 text-ink sm:max-w-xl">
            {bracket.reseedSummary}
          </p>
        </div>
      ) : (
        <h2 id={`${bracket.conference}-heading`} className="sr-only">
          {bracket.conference}
        </h2>
      )}
      <div className={`grid grid-cols-1 ${compact ? "gap-2 md:grid-cols-3" : "gap-4 md:grid-cols-3"}`}>
        {ordered.map((column) => (
          <div key={column.title} className="flex min-w-0 flex-col gap-2">
            <h3 className="rounded-md bg-ink px-2 py-1.5 text-center font-display text-[11px] tracking-[0.14em] text-paper uppercase">
              {column.title}
            </h3>
            <div className={column.kind === "wild" ? "" : "md:my-auto"}>{column.body}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
