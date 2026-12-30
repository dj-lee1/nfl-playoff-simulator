"use client";

import { useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { TeamLogo } from "@/components/TeamLogo";
import type { Scenario } from "@/lib/engine";
import {
  DIVISIONS,
  dropTeamOnSlot,
  pictureFromSeeds,
  seedsFromPicture,
  selectableDivisionTeams,
  setDivisionWinner,
  setWildcard,
  teamsInTheHunt,
  wildcardOptions,
  type SeedDropTarget,
} from "@/lib/seeding";
import { formatTeamRecord } from "@/lib/standings";
import {
  DEFAULT_SEEDS,
  clinchLabel,
  clinchedDivisionWinner,
  getTeam,
  hasClinchedBerth,
  type Conference,
  type Division,
} from "@/lib/teams";

interface SeedPanelProps {
  open: boolean;
  scenario: Scenario;
  onChangeSeeds: (conference: Conference, seeds: string[]) => void;
  onReset: () => void;
  onOpenScenarios: () => void;
  onCollapse: () => void;
}

function recordLabel(scenario: Scenario, abbr: string): string {
  return formatTeamRecord(scenario.records[abbr] ?? getTeam(abbr));
}

function ConferenceEditor({
  conference,
  scenario,
  onChangeSeeds,
  dragging,
  onDragStart,
}: {
  conference: Conference;
  scenario: Scenario;
  onChangeSeeds: (conference: Conference, seeds: string[]) => void;
  dragging: string | null;
  onDragStart: (abbr: string, event: ReactPointerEvent<HTMLElement>) => void;
}) {
  const seeds = scenario.seeds[conference];
  const records = scenario.records;
  const picture = pictureFromSeeds(conference, seeds, records);
  const projected = seedsFromPicture(picture, records);

  function commit(next: ReturnType<typeof pictureFromSeeds>) {
    onChangeSeeds(conference, seedsFromPicture(next, records));
  }

  return (
    <section className="min-w-0">
      <h3 className="mb-3 font-display text-xl tracking-wide">{conference}</h3>

      <p className="mb-2 text-xs font-semibold tracking-wide text-muted uppercase">Division winners</p>
      <div className="flex flex-col gap-2">
        {DIVISIONS.map((division) => {
          const abbr = picture.divisionWinners[division];
          const team = getTeam(abbr);
          const locked = clinchedDivisionWinner(conference, division) === abbr;
          const options = selectableDivisionTeams(conference, division, records);
          const badge = clinchLabel(abbr);
          return (
            <div
              key={division}
              data-drop-conference={conference}
              data-drop-type="division"
              data-drop-division={division}
              className={`flex items-center gap-2 rounded-md ${dragging ? "outline outline-1 outline-dashed outline-line" : ""}`}
            >
              <button
                type="button"
                className="flex h-11 w-8 shrink-0 cursor-grab touch-none items-center justify-center text-muted active:cursor-grabbing"
                aria-label={`Drag ${team.nickname}`}
                onPointerDown={(event) => onDragStart(abbr, event)}
              >
                ::
              </button>
              <span className="w-14 shrink-0 text-sm text-muted">{division}</span>
              <TeamLogo abbr={abbr} size={24} />
              <select
                value={abbr}
                disabled={locked}
                onChange={(event) =>
                  commit(setDivisionWinner(conference, picture, division, event.target.value, records))
                }
                className="min-h-11 min-w-0 flex-1 rounded-md border border-line bg-card px-2 text-sm text-ink disabled:opacity-80"
                aria-label={`${conference} ${division} winner`}
              >
                {options.map((option) => (
                  <option key={option.abbr} value={option.abbr}>
                    {option.nickname} · {recordLabel(scenario, option.abbr)}
                  </option>
                ))}
              </select>
              <span className="w-24 shrink-0 text-right text-xs text-muted sm:w-28">
                {locked || badge ? (
                  <span className="font-semibold text-[var(--host)]">{badge ?? "Clinched"}</span>
                ) : (
                  <>Seed {projected.indexOf(team.abbr) + 1}</>
                )}
              </span>
            </div>
          );
        })}
      </div>

      <p className="mt-4 mb-2 text-xs font-semibold tracking-wide text-muted uppercase">
        Wild cards, by record
      </p>
      <div className="flex flex-col gap-2">
        {picture.wildcards.map((abbr, index) => {
          const locked = hasClinchedBerth(abbr);
          const options = wildcardOptions(conference, picture, abbr, records);
          return (
            <div
              key={`${conference}-wc-${abbr}`}
              data-drop-conference={conference}
              data-drop-type="wildcard"
              data-drop-index={index}
              className={`flex items-center gap-2 rounded-md ${dragging ? "outline outline-1 outline-dashed outline-line" : ""}`}
            >
              <button
                type="button"
                className="flex h-11 w-8 shrink-0 cursor-grab touch-none items-center justify-center text-muted active:cursor-grabbing"
                aria-label={`Drag ${getTeam(abbr).nickname}`}
                onPointerDown={(event) => onDragStart(abbr, event)}
              >
                ::
              </button>
              <span className="w-14 shrink-0 text-sm text-muted">WC {index + 1}</span>
              <TeamLogo abbr={abbr} size={24} />
              <select
                value={abbr}
                disabled={locked}
                onChange={(event) => commit(setWildcard(picture, index, event.target.value, records))}
                className="min-h-11 min-w-0 flex-1 rounded-md border border-line bg-card px-2 text-sm text-ink disabled:opacity-80"
                aria-label={`${conference} wild card ${index + 1}`}
              >
                {options.map((option) => (
                  <option key={option.abbr} value={option.abbr}>
                    {option.nickname} · {recordLabel(scenario, option.abbr)}
                  </option>
                ))}
              </select>
              <span className="w-24 shrink-0 text-right text-xs text-muted sm:w-28">
                {locked ? (
                  <span className="font-semibold text-[var(--host)]">{clinchLabel(abbr)}</span>
                ) : (
                  <>Seed {projected.indexOf(abbr) + 1}</>
                )}
              </span>
            </div>
          );
        })}
      </div>

      <p className="mt-3 text-xs leading-5 text-muted">
        Drag a team onto a division or wild-card slot. Seeds re-index automatically. Clinched teams
        stay locked, and eliminated teams cannot be selected.
      </p>
      <div
        data-drop-conference={conference}
        data-drop-type="hunt"
        className="mt-2 flex flex-wrap items-center gap-2"
      >
        <span className="text-xs leading-5 text-muted">In the Hunt:</span>
        {teamsInTheHunt(conference, projected, records).length === 0 ? (
          <span className="text-xs text-muted">None</span>
        ) : (
          teamsInTheHunt(conference, projected, records).map((team) => (
            <button
              key={team.abbr}
              type="button"
              data-drag-team={team.abbr}
              onPointerDown={(event) => onDragStart(team.abbr, event)}
              className="inline-flex min-h-11 cursor-grab touch-none items-center gap-1.5 rounded-md border border-line bg-paper px-2 text-xs active:cursor-grabbing"
            >
              <TeamLogo abbr={team.abbr} size={18} />
              {team.abbr} {recordLabel(scenario, team.abbr)}
            </button>
          ))
        )}
      </div>
    </section>
  );
}

export function SeedPanel({
  open,
  scenario,
  onChangeSeeds,
  onReset,
  onOpenScenarios,
  onCollapse,
}: SeedPanelProps) {
  const [dragging, setDragging] = useState<string | null>(null);
  const dragRef = useRef<{ abbr: string; x: number; y: number; active: boolean } | null>(null);

  if (!open) return null;

  const dirty =
    scenario.seeds.AFC.join() !== DEFAULT_SEEDS.AFC.join() ||
    scenario.seeds.NFC.join() !== DEFAULT_SEEDS.NFC.join();

  function onDragStart(abbr: string, event: ReactPointerEvent<HTMLElement>) {
    if (event.button !== 0 && event.pointerType === "mouse") return;
    dragRef.current = { abbr, x: event.clientX, y: event.clientY, active: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function onPointerMove(event: ReactPointerEvent<HTMLElement>) {
    const drag = dragRef.current;
    if (!drag) return;
    const distance = Math.hypot(event.clientX - drag.x, event.clientY - drag.y);
    if (!drag.active && distance < 8) return;
    drag.active = true;
    event.preventDefault();
    setDragging(drag.abbr);
  }

  function onPointerUp(event: ReactPointerEvent<HTMLElement>) {
    const drag = dragRef.current;
    dragRef.current = null;
    setDragging(null);
    if (!drag?.active) return;

    const target = document.elementFromPoint(event.clientX, event.clientY)?.closest("[data-drop-type]");
    if (!(target instanceof HTMLElement)) return;
    const conference = target.dataset.dropConference as Conference | undefined;
    const type = target.dataset.dropType;
    if (!conference || getTeam(drag.abbr).conference !== conference) return;

    let slot: SeedDropTarget | null = null;
    if (type === "division" && target.dataset.dropDivision) {
      slot = { type: "division", division: target.dataset.dropDivision as Division };
    } else if (type === "wildcard") {
      slot = { type: "wildcard", index: Number(target.dataset.dropIndex) };
    } else if (type === "hunt") {
      slot = { type: "hunt" };
    }
    if (!slot) return;
    onChangeSeeds(
      conference,
      dropTeamOnSlot(conference, scenario.seeds[conference], drag.abbr, slot, scenario.records),
    );
  }

  return (
    <section
      id="edit-seeds-panel"
      aria-labelledby="edit-seeds-heading"
      className={`relative border-b border-line bg-card ${dragging ? "touch-none" : ""}`}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={() => {
        dragRef.current = null;
        setDragging(null);
      }}
    >
      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-5 px-3 py-4 sm:px-5">
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <h2 id="edit-seeds-heading" className="font-display text-2xl tracking-wide">
              Edit seeds
            </h2>
            <button
              type="button"
              className="btn btn-secondary shrink-0"
              aria-expanded="true"
              aria-controls="edit-seeds-panel"
              onClick={onCollapse}
            >
              <span aria-hidden="true" className="mr-1 inline-block -translate-y-px text-base leading-none">
                ▴
              </span>
              Collapse
            </button>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <p className="text-sm text-muted">
              Use the dropdowns or drag a team onto a slot. Open divisions include every team still
              alive, including Washington in the NFC East.
            </p>
            <button type="button" className="btn btn-secondary shrink-0 self-start" onClick={onOpenScenarios}>
              Games & Scenarios
            </button>
          </div>
        </div>
        {dragging ? (
          <p
            className="pointer-events-none absolute top-2 right-3 rounded-md bg-ink px-2 py-1 text-xs font-semibold text-paper sm:right-5"
            aria-live="polite"
          >
            Moving {getTeam(dragging).city} {getTeam(dragging).nickname}
          </p>
        ) : null}
        <div className="grid gap-8 lg:grid-cols-2">
          <ConferenceEditor
            conference="AFC"
            scenario={scenario}
            onChangeSeeds={onChangeSeeds}
            dragging={dragging}
            onDragStart={onDragStart}
          />
          <ConferenceEditor
            conference="NFC"
            scenario={scenario}
            onChangeSeeds={onChangeSeeds}
            dragging={dragging}
            onDragStart={onDragStart}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={onReset} className="btn btn-primary">
            Reset to Dec 30 standings
          </button>
          {dirty ? <p className="self-center text-xs text-muted">Custom seeds are active.</p> : null}
        </div>
      </div>
    </section>
  );
}
