"use client";
// Pick a learning track (lib/game/tracks.ts): a radio group (one Tab stop, arrow keys move
// the choice, components/radioGroup.ts), and reinforcement learning shown apart as
// "Coming soon": not a choice, only a way to start with Python meanwhile.
// Used by the first-visit dialog and by Settings.
import { onRadioGroupKeyDown, radioTabIndex } from "./radioGroup";
import Icon from "./icons/Icon";
import { TRACK_LABEL, TRACKS, type Track } from "@/lib/game/tracks";

/** One line on each track. `bridge`: this build has the Python bridge into robotics. */
export function trackBlurb(track: Track, bridge: boolean): string {
  if (track === "python") return "The Orbit Orders story. Five seasons of Python, fixing and checking what Byte writes.";
  if (track === "robotics") {
    const start = bridge ? "Starts with a short Python bridge, or opens after Floor 1." : "Opens after Floor 1 of the Python story.";
    return `Grabby the packing arm, then the maths of real robot arms in 3D. ${start}`;
  }
  return "All tracks side by side. Pick any open ticket next.";
}

const NAME: Record<Track, string> = { python: "Python coding", robotics: "Robotics", mix: TRACK_LABEL.mix };

/** What the reinforcement learning track will cover, for its "Coming soon" card. */
export const RL_BLURB = "Agents that learn from rewards, and rewards that teach them the wrong thing.";

type Props = {
  value: Track;
  onChange: (track: Track) => void;
  /** id of the element that names the group. */
  labelledBy: string;
  bridge: boolean;
  /** "Start with Python meanwhile" on the coming-soon card. */
  onPythonMeanwhile: () => void;
  testId?: string;
};

export default function TrackChoice({ value, onChange, labelledBy, bridge, onPythonMeanwhile, testId = "track-choice" }: Props) {
  const checked = TRACKS.indexOf(value);
  return (
    <div data-testid={testId}>
      <div role="radiogroup" aria-labelledby={labelledBy} onKeyDown={onRadioGroupKeyDown} className="grid gap-2">
        {TRACKS.map((t, i) => (
          <button
            key={t}
            type="button"
            role="radio"
            aria-checked={value === t}
            tabIndex={radioTabIndex(i, checked)}
            data-testid={`track-${t}`}
            onClick={() => onChange(t)}
            className={`flex min-h-11 items-start gap-3 rounded-lg border px-3 py-2.5 text-left ${
              value === t ? "border-signal bg-signal/15" : "border-slate-600 hover:bg-slate-800"
            }`}
          >
            <span aria-hidden className={`mt-1 grid h-4 w-4 shrink-0 place-items-center rounded-full border-2 ${value === t ? "border-signal" : "border-slate-400"}`}>
              {value === t && <span className="h-2 w-2 rounded-full bg-signal" />}
            </span>
            <span className="min-w-0">
              <span className="block font-semibold text-ink">{NAME[t]}</span>
              <span className="block text-sm text-slate-300">{trackBlurb(t, bridge)}</span>
            </span>
          </button>
        ))}
      </div>
      <RlComingSoon onPythonMeanwhile={onPythonMeanwhile} />
    </div>
  );
}

/** Reinforcement learning: not built yet, so it is never offered as a start. */
export function RlComingSoon({ onPythonMeanwhile, action = "Start with Python meanwhile" }: { onPythonMeanwhile?: () => void; action?: string }) {
  return (
    <div className="mt-2 rounded-lg border border-dashed border-slate-600 px-3 py-2.5" data-testid="track-rl">
      <p className="font-semibold text-slate-100">
        Reinforcement learning{" "}
        <span className="ml-1 inline-flex items-center gap-1 text-sm font-normal text-slate-300" data-testid="track-rl-status">
          <Icon name="pending" />
          Coming soon
        </span>
      </p>
      <p className="text-sm text-slate-300">{RL_BLURB}</p>
      {onPythonMeanwhile && (
        <button type="button" data-testid="track-rl-python" onClick={onPythonMeanwhile} className="mt-1 inline-block min-h-8 py-1 text-sm font-semibold text-ink underline decoration-signal decoration-2 underline-offset-4">
          {action}
        </button>
      )}
    </div>
  );
}
