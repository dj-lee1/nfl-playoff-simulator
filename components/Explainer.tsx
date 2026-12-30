export const FAQS = [
  {
    question: "How does NFL playoff re-seeding differ from a static bracket?",
    answer:
      "A static bracket locks every later matchup before the first game is played. The NFL does not. After the Wild Card round, the remaining teams are re-seeded. The No. 1 seed always hosts the lowest remaining seed, and the other two winners play each other. An upset in the Wild Card round can change who the No. 1 seed hosts in the Divisional Round.",
  },
  {
    question: "Who does the No. 1 seed play in the Divisional Round?",
    answer:
      "The No. 1 seed hosts the lowest remaining seed among the three Wild Card winners. If the No. 7 seed wins its Wild Card game, the No. 1 seed is locked into hosting No. 7 immediately, because no other remaining team can be a lower seed.",
  },
  {
    question: "How does home-field advantage work in the NFL playoffs?",
    answer:
      "In the Wild Card, Divisional, and Conference Championship rounds, the higher remaining seed hosts. The No. 1 seed hosts its Divisional game. The Super Bowl is played at a neutral site, so neither conference champion is the home team.",
  },
  {
    question: "How does the 14-team NFL playoff format work?",
    answer:
      "Each conference sends seven teams. Seeds 2 through 7 play the Wild Card round: No. 2 hosts No. 7, No. 3 hosts No. 6, and No. 4 hosts No. 5. The No. 1 seed receives a first-round bye. The three Wild Card winners join the No. 1 seed in a re-seeded Divisional Round. The two Divisional winners meet in the Conference Championship, and the AFC and NFC champions meet in the Super Bowl.",
  },
  {
    question: "What happens to later picks if I change a Wild Card winner?",
    answer:
      "PlayoffPath keeps any later pick that is still valid in the new matchup and clears only the picks that the new result makes impossible. If the No. 1 seed had already been picked to advance and is still in its Divisional game, that pick stays.",
  },
];

export function Explainer() {
  return (
    <section className="border-t border-line bg-card" aria-labelledby="how-reseeding-works">
      <div className="mx-auto grid w-full max-w-[1600px] gap-10 px-3 py-12 sm:px-5 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <h2 id="how-reseeding-works" className="font-display text-3xl tracking-wide">
            How NFL playoff re-seeding works
          </h2>
          <div className="mt-4 space-y-4 text-base leading-7 text-ink">
            <p>
              The 2026-27 NFL playoffs use the 14-team format: seven seeds in the AFC and seven in
              the NFC. The No. 1 seed in each conference gets a first-round bye and waits for the
              Wild Card winners.
            </p>
            <p>
              Wild Card weekend is fixed by seed. No. 2 hosts No. 7, No. 3 hosts No. 6, and No. 4
              hosts No. 5. Those three winners then join the No. 1 seed, and the bracket is rebuilt
              from the seeds that remain.
            </p>
            <p>
              In the Divisional Round, the No. 1 seed always hosts the lowest remaining seed, which
              is the Wild Card winner with the highest seed number. The other two winners play each
              other, and the higher remaining seed hosts. That is why a No. 7 upset immediately
              changes the No. 1 seed&apos;s opponent.
            </p>
            <p>
              The Conference Championship is also re-seeded by what remains: the higher surviving
              seed hosts. Super Bowl LXI is AFC champion versus NFC champion at a neutral site.
            </p>
            <p>
              PlayoffPath opens on the playoff picture as of December 30, 2026, after Detroit beat
              the Giants 17-10. Use Edit seeds or Scenarios to test the rest of the regular season,
              then share the exact scenario with a link.
            </p>
          </div>
        </div>
        <div>
          <h2 className="font-display text-3xl tracking-wide">FAQ</h2>
          <div className="mt-4 divide-y divide-line border-y border-line">
            {FAQS.map((item) => (
              <details key={item.question} className="py-3">
                <summary className="cursor-pointer font-semibold">{item.question}</summary>
                <p className="mt-2 text-sm leading-6 text-muted">{item.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
