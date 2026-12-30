"use client";

import { createContext, useContext, type ReactNode } from "react";
import { formatTeamRecord, type TeamRecord } from "@/lib/standings";
import { getTeam } from "@/lib/teams";

const RecordsContext = createContext<Record<string, TeamRecord> | null>(null);

export function RecordsProvider({
  records,
  children,
}: {
  records: Record<string, TeamRecord>;
  children: ReactNode;
}) {
  return <RecordsContext.Provider value={records}>{children}</RecordsContext.Provider>;
}

export function useTeamRecord(abbr: string): string {
  const records = useContext(RecordsContext);
  const record = records?.[abbr] ?? getTeam(abbr);
  return formatTeamRecord(record);
}
