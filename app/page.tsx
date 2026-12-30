import { Suspense } from "react";
import { Explainer } from "@/components/Explainer";
import { JsonLd } from "@/components/JsonLd";
import { PlayoffApp } from "@/components/PlayoffApp";
import { SharedPlayoffApp } from "@/components/SharedPlayoffApp";
import { defaultScenario } from "@/lib/engine";

export default function Home() {
  return (
    <>
      <JsonLd />
      <Suspense fallback={<PlayoffApp initial={defaultScenario()} syncUrl={false} />}>
        <SharedPlayoffApp />
      </Suspense>
      <Explainer />
      <footer className="border-t border-line px-3 py-6 text-center text-xs text-muted sm:px-5">
        PlayoffPath is an independent simulator for the 2026-27 NFL playoffs. It is not affiliated
        with the NFL or its clubs. Team names and colors are used only to identify matchups.
      </footer>
    </>
  );
}
