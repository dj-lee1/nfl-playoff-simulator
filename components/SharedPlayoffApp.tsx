"use client";

import { useSearchParams } from "next/navigation";
import { PlayoffApp } from "@/components/PlayoffApp";
import { decodeScenario } from "@/lib/scenario";

export function SharedPlayoffApp() {
  const searchParams = useSearchParams();
  const query = searchParams.toString();
  return <PlayoffApp key={query} initial={decodeScenario(searchParams)} />;
}
