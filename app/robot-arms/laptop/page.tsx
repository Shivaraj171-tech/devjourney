import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import { parseLabs } from "@/lib/arms/labs";
import { ROAD } from "@/lib/arms/road";
import { REPO } from "@/lib/repo";

export const metadata: Metadata = {
  title: "Robot arms on your own laptop · DevJourney",
  description: "42 labs with numpy and the MuJoCo physics simulator, and the way from there to ROS 2 and a real arm.",
};

const link = "text-ink underline underline-offset-4";

function Code({ children, label }: { children: string; label: string }) {
  return (
    <pre tabIndex={0} aria-label={label} className="mt-3 overflow-x-auto rounded-lg border border-rule bg-slate-900 p-3 text-sm leading-relaxed text-slate-100">
      <code>{children}</code>
    </pre>
  );
}

export default function LaptopPage() {
  const labs = parseLabs(readFileSync(join(process.cwd(), "labs", "manipulators", "catalog.py"), "utf-8"));
  const modules = [...new Set(labs.map((l) => l.module))];
  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:py-10">
      <p>
        <Link href="/robot-arms/" className={link}>
          The robot arms road
        </Link>
      </p>
      <h1 className="mt-2 font-display text-3xl font-bold text-ink sm:text-4xl">Robot arms on your own laptop</h1>
      <p className="mt-3 max-w-prose text-lg text-slate-200">
        In the browser you write everything yourself in plain Python. These {labs.length} labs use the tools that robot people use every day, numpy and the MuJoCo physics simulator. An arm falls there when you forget gravity.
      </p>
      <p className="mt-2 max-w-prose text-slate-300">They follow the same modules, so do a module here first and its labs afterwards. They are harder than the tickets, with an hour or more for most of them.</p>

      <h2 className="mt-8 font-display text-2xl font-bold text-ink">Set it up</h2>
      <p className="mt-2 max-w-prose text-slate-200">
        The easy way is{" "}
        <Link href="/download/" className={link}>
          the zip for your PC
        </Link>
        . Python and every package are already inside, and its Robot labs file opens the menu.
      </p>
      <p className="mt-3 max-w-prose text-slate-200">You can also set it up yourself with git and Python 3.12 or newer. Neither way needs a graphics card.</p>
      <Code label="Commands to set up the labs">{`git clone ${REPO}.git
cd devjourney
python3 -m venv .venv
source .venv/bin/activate        # Windows: .venv\\Scripts\\activate
pip install -r labs/manipulators/requirements.txt
python -m labs.manipulators      # the menu`}</Code>
      <p className="mt-3 max-w-prose text-slate-200">
        The menu shows a lab, checks your code and gives hints. The{" "}
        <a href={`${REPO}/tree/main/labs/manipulators#readme`} className={link}>
          labs&apos; own guide
        </a>{" "}
        has the rest.
      </p>

      <h2 className="mt-8 font-display text-2xl font-bold text-ink">The labs</h2>
      <div data-testid="laptop-labs">
        {modules.map((m) => (
          <section key={m} className="mt-4 border-t border-rule pt-3">
            <h3 className="font-semibold text-slate-100">{ROAD.find((s) => s.id === `m${m}`)?.subject ?? `Module ${m}`}</h3>
            <ul className="mt-1">
              {labs
                .filter((l) => l.module === m)
                .map((l) => (
                  <li key={l.number} className="flex flex-wrap items-baseline gap-x-3 py-1">
                    <span className="num text-sm text-slate-300">{String(l.number).padStart(2, "0")}</span>
                    <a href={`${REPO}/tree/main/labs/manipulators/${l.folder}#readme`} className={link}>
                      {l.title}
                    </a>
                    {l.mujoco && <span className="text-sm text-slate-300">with MuJoCo</span>}
                  </li>
                ))}
            </ul>
          </section>
        ))}
      </div>

      <h2 className="mt-8 font-display text-2xl font-bold text-ink">From there to a real arm</h2>
      <p className="mt-2 max-w-prose text-slate-200">
        Many robot arms can be driven through ROS 2. It is free, and easiest on Ubuntu Linux. Module 11 teaches its messages. After that, the makers&apos; own guides are the best place to go on:
      </p>
      <ul className="mt-3 list-disc space-y-2 pl-5 text-slate-200">
        <li>
          <a href="https://docs.ros.org/" className={link}>
            The ROS 2 documentation
          </a>
          , for installing it and the first tutorials. Take a release marked LTS, since those are supported for five years.
        </li>
        <li>
          <a href="https://docs.universal-robots.com/Universal_Robots_ROS_Documentation/rolling/doc/ur_robot_driver/ur_robot_driver/doc/usage/startup.html" className={link}>
            Universal Robots&apos; ROS 2 driver
          </a>
          , for the arm of this course.
        </li>
        <li>
          <a href="https://control.ros.org/rolling/doc/ros2_controllers/joint_trajectory_controller/doc/userdoc.html" className={link}>
            The joint trajectory controller
          </a>
          , the program that receives the moves of Module 11.
        </li>
      </ul>
      <p className="mt-4 max-w-prose text-slate-200">You can start that driver without an arm. It then only pretends that the joints follow, which is enough to see real messages:</p>
      <Code label="Commands to start the driver without an arm">{`ros2 launch ur_robot_driver ur_control.launch.py \\
    ur_type:=ur7e robot_ip:=192.168.56.101 use_mock_hardware:=true
ros2 topic echo /joint_states    # in a second terminal`}</Code>
      <p className="mt-3 max-w-prose text-slate-300">
        These two come from the driver&apos;s guide and from ROS. We haven&apos;t run them for this page, so if one fails, trust the guide. It may have changed since December 2026.
      </p>
      <p className="mt-4 max-w-prose border-l-2 border-signal pl-3 text-slate-200">
        A real arm can hurt people. Before you move one, read its safety manual and have somebody with you who knows that arm.
      </p>
    </div>
  );
}
