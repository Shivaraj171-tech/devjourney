# DevJourney

**Learn robot arms from zero: the Python, the maths, the motion.** Free, open source, and in your browser.

[Start learning](https://shivaraj171-tech.github.io/devjourney/) · [Run it on your own PC](https://shivaraj171-tech.github.io/devjourney/download/) · [Help build it](CONTRIBUTING.md)

![The home page of DevJourney](docs/images/home.png)

## What you learn

1. **Python for robot arms**: from your first line of code to classes, tests and exceptions, on the code that runs Grabby, a small robot arm.
2. **The maths**: sin and cos, vectors, matrices and slopes, one short lesson each.
3. **Robot arms**: modules that go from rotation matrices to control, grasping, cameras, depth, planning, a real robot's messages, learning from people, working next to people and arms with a joint to spare.
4. **Practice**: exam problems checked step by step, mock papers, projects from an empty file, and robot labs with a physics simulator.

You play a new developer at **Orbit Orders**, a small fictional robotics team, and learn by closing short tickets. Your teammate **Byte** is an AI that is not always right, so you also practise checking code you didn't write. It doesn't teach git, the command line, APIs or SQL.

Every level is open from the first visit. There is no account and no tracking, and your progress stays in your browser.

## Use it

- **On the web**: <https://shivaraj171-tech.github.io/devjourney/>
- **On your own PC, without the internet**: get the zip for Windows, Mac or Linux from the [download page](https://shivaraj171-tech.github.io/devjourney/download/). Python, the simulator and the labs are inside. GitHub's own "Download ZIP" button gives you only the source code.

## Run the code

You need [Node](https://nodejs.org) 22.6 or newer.

```bash
git clone https://github.com/Shivaraj171-tech/devjourney.git
cd devjourney
npm ci
npm run dev
```

Then open <http://localhost:3000>. `npm run build` makes a static site in `out/` that any web host can serve.

## Help build it

You don't have to write code. Telling us where a lesson lost you is one of the most useful things you can do.

- **Found a mistake?** Use the "Report a mistake" link at the end of the lesson, or [open an issue](https://github.com/Shivaraj171-tech/devjourney/issues/new/choose).
- **Want a first task?** Pick one from the [starter tasks](docs/starter-tasks.md). Some need no code.
- **Ready to change something?** [CONTRIBUTING.md](CONTRIBUTING.md) has the setup, the checks and the writing rules.

| Folder | What is in it |
|---|---|
| `content/` | The lessons, exam problems, projects and warm-ups |
| `app/`, `components/`, `lib/` | The website (Next.js and TypeScript) |
| `labs/` | Robot labs for your own PC (Python and MuJoCo) |
| `desktop/` | Makes the zips for your own PC |
| `scripts/`, `e2e/` | The content checker and the tests |
| `docs/` | [Guides and plans](docs/README.md) |
| `coach/` | A separate terminal tool, not part of the site |

By taking part you agree to the [code of conduct](CODE_OF_CONDUCT.md). Security problems go through [SECURITY.md](SECURITY.md), not a public issue.

## Licence

- **Code**: [MIT](LICENSE). This includes the Python inside the lessons.
- **Lessons** (the written material in `content/` and the lab guides): [CC BY 4.0](LICENSE-CONTENT). Reuse and change them, also commercially, as long as you give credit.
- **Work by others** keeps its own licence. What the site ships is listed in [third-party-licences.txt](https://shivaraj171-tech.github.io/devjourney/third-party-licences.txt), which every build makes afresh. The skills and agents in `.claude/` have a `THIRD_PARTY.md` in their folders.
