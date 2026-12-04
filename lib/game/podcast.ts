// The listen-along player (components/Podcast.tsx) speaks one sentence at a time: some browsers
// stop a long utterance part-way, and pausing between sentences is natural. Pure, unit-tested in
// lib/__tests__/flashcards.test.ts.

/** Split a line into sentences at ".", "?" or "!" followed by a space. */
export function sentences(line: string): string[] {
  return line
    .split(/(?<=[.?!])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

/** About how long an episode takes, at ~150 spoken words a minute. */
export function minutesOf(lines: { say: string }[], rate = 1): number {
  const words = lines.reduce((n, l) => n + l.say.split(/\s+/).filter(Boolean).length, 0);
  return words / (150 * rate);
}
