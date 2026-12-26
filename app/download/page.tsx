import type { Metadata } from "next";
import Link from "next/link";
import { withBase } from "@/lib/basePath";
import { REPO, zipUrl } from "@/lib/repo";

export const metadata: Metadata = {
  title: "Run it on your own PC · DevJourney",
  description: "The whole robot arm course and its simulator labs in one zip for Windows, Mac or Linux. Nothing to install, and it works without the internet.",
};

const link = "text-ink underline underline-offset-4";
const file = "font-semibold text-ink";

const ZIPS = [
  { id: "windows", system: "Windows", needs: "Windows 10 or 11, 64-bit" },
  // To the steps below: a zip that a Mac browser downloads can't be started (see there).
  { id: "mac", system: "Mac", needs: "Apple chip (M1 or newer)", href: "#mac" },
  { id: "linux", system: "Linux", needs: "64-bit Intel or AMD" },
];

export default function DownloadPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:py-10">
      <h1 className="font-display text-3xl font-bold text-ink sm:text-4xl">Run it on your own PC</h1>
      <p className="mt-3 max-w-prose text-lg text-slate-200">
        One zip holds the whole course and the 42 simulator labs, with Python, numpy, MuJoCo and matplotlib already inside. There is nothing to install, and it works without the internet.
      </p>

      <ul className="mt-6 grid gap-3 sm:grid-cols-3" data-testid="zips">
        {ZIPS.map((z) => (
          <li key={z.id}>
            <a href={z.href ?? zipUrl(z.id)} className="block h-full rounded-lg border border-slate-600 p-4 hover:border-signal hover:bg-slate-800">
              <span className="block text-lg font-semibold text-ink">{z.system}</span>
              <span className="block text-sm text-slate-300">{z.needs}</span>
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-sm text-slate-300">Each is 110 to 140 MB, and about 400 MB once unpacked.</p>

      <h2 className="mt-8 font-display text-2xl font-bold text-ink">Start it</h2>
      <h3 className="mt-4 font-semibold text-slate-100">Windows</h3>
      <ol className="mt-1 list-decimal space-y-1 pl-5 text-slate-200">
        <li>Right-click the zip and choose Extract All.</li>
        <li>
          In the new folder, double-click <span className={file}>Start DevJourney</span>. Windows may warn you, because the file isn&apos;t signed by a company. Then choose More info and Run anyway.
        </li>
      </ol>
      <h3 id="mac" className="mt-4 scroll-mt-20 font-semibold text-slate-100">
        Mac
      </h3>
      <p className="mt-1 max-w-prose text-slate-200">
        A Mac blocks unsigned programs that a browser downloaded. So open Terminal and paste this. It downloads the zip, unpacks it in your home folder and starts it:
      </p>
      <pre tabIndex={0} aria-label="Command for the Mac" className="mt-2 overflow-x-auto rounded-lg border border-rule bg-slate-900 p-3 text-sm leading-relaxed text-slate-100">
        <code>{`cd ~ && curl -fL -o devjourney.zip ${zipUrl("mac")} \\
  && unzip -q devjourney.zip && open "DevJourney/Start DevJourney.command"`}</code>
      </pre>
      <p className="mt-2 max-w-prose text-slate-200">
        Next time, double-click <span className={file}>Start DevJourney</span> in that folder.
      </p>
      <h3 className="mt-4 font-semibold text-slate-100">Linux</h3>
      <p className="mt-1 max-w-prose text-slate-200">
        Unpack the zip and run <span className={file}>./start-devjourney.sh</span> in the new folder.
      </p>
      <p className="mt-4 max-w-prose text-slate-200">
        Your browser opens the course. Keep the small window open while you learn. The labs have their own start file next to it, <span className={file}>Robot labs</span>, and{" "}
        <Link href="/robot-arms/laptop/" className={link}>
          a page that lists them
        </Link>
        .
      </p>

      <h2 className="mt-8 font-display text-2xl font-bold text-ink">Web or PC?</h2>
      <p className="mt-2 max-w-prose text-slate-200">
        The lessons are the same in both. On the web there is nothing to download, and it also works on a phone. The PC version adds the labs with a real physics simulator, and needs no internet.
      </p>
      <p className="mt-2 max-w-prose text-slate-200">
        Each keeps its own progress. To carry it over, copy your backup code in{" "}
        <Link href="/settings/" className={link}>
          Settings
        </Link>{" "}
        and restore it in the other one.
      </p>
      <p className="mt-2 max-w-prose text-slate-200">
        ROS 2 isn&apos;t in the zip, because it is a large install of its own. Do you want to change the course itself? Then{" "}
        <a href={`${REPO}/blob/main/CONTRIBUTING.md`} className={link}>
          start from the code on GitHub
        </a>
        . DevJourney is open source, and so is{" "}
        <a href={withBase("/third-party-licences.txt")} data-testid="third-party" className={link}>
          the work by others it is built on
        </a>
        .
      </p>
    </div>
  );
}
