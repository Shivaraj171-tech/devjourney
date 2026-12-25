"""Build the "run it on your own PC" zips: the site, the robot labs, Python and every package.

    npm run build                                  # makes out/ (no base path)
    python3 desktop/build.py windows mac linux     # makes dist/devjourney-<system>.zip

Needs `uv` (pip install uv) and the internet. Any system can build all three, because uv
downloads ready-made Pythons and wheels. .github/workflows/desktop.yml builds them, tries each one
on its own system, and publishes them after a merge.
"""

from __future__ import annotations

import argparse
import os
import shutil
import subprocess
import tempfile
import zipfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FILES = ROOT / "desktop" / "files"
FOLDER = "DevJourney"
PYTHON = "3.13"

# system: (uv's name for the Python build, uv's name for the wheels, where packages go)
SYSTEMS = {
    "windows": ("windows-x86_64-none", "x86_64-pc-windows-msvc", "Lib/site-packages"),
    "mac": ("macos-aarch64-none", "aarch64-apple-darwin", f"lib/python{PYTHON}/site-packages"),
    "linux": ("linux-x86_64-gnu", "x86_64-manylinux_2_28", f"lib/python{PYTHON}/site-packages"),
}
STARTERS = {
    "windows": ("Start DevJourney.bat", "Robot labs.bat"),
    "mac": ("Start DevJourney.command", "Robot labs.command"),
    "linux": ("start-devjourney.sh", "robot-labs.sh"),
}

READ_ME = """DevJourney on your own computer
===============================

Everything is in this folder. You don't need to install anything, and it works without the internet.

THE COURSE
  Start "{course}".
  Your browser opens http://127.0.0.1:8765/. Keep the small window open while you learn.

THE ROBOT LABS (numpy and the MuJoCo simulator)
  Start "{labs}".
  You write your code in labs/manipulators/<lab>/starter.py, with any editor.

YOUR PROGRESS
  The course saves it in your browser, and the web version has its own.
  To carry it over, open Settings (the wrench at the top right), copy the backup code and restore it in the other one.
  Your lab code is in this folder, so keep a copy of it before you delete the folder.

LICENCES
  Code: LICENSE (MIT). Lessons: LICENSE-CONTENT (CC BY 4.0).
  Python and the packages in python/ come with their own licences.

Version {version}
https://github.com/Shivaraj171-tech/devjourney
"""


def run(*cmd: str, **kwargs) -> str:
    return subprocess.run(cmd, check=True, text=True, stdout=subprocess.PIPE, **kwargs).stdout


def add_python(system: str, dest: Path, tmp: Path) -> None:
    build, wheels, packages = SYSTEMS[system]
    run("uv", "python", "install", f"cpython-{PYTHON}-{build}", "--install-dir", str(tmp), "--no-bin")
    found = [p for p in tmp.glob(f"cpython-{PYTHON}.*-{build}") if not p.is_symlink()]
    if len(found) != 1:
        raise SystemExit(f"expected one Python for {system}, found {found}")
    # Left out: Python's own tests, what is needed only to compile C code, and manual pages. Shortcut
    # names (python3 for python3.13) go too, because not every unzip program can make links.
    skip = shutil.ignore_patterns("test", "idlelib", "include", "libs", "share", "BUILD", "__pycache__", "EXTERNALLY-MANAGED", "*.a", "*.pdb")

    def ignore(folder: str, names: list[str]) -> set[str]:
        return set(skip(folder, names)) | {n for n in names if (Path(folder) / n).is_symlink()}

    shutil.copytree(found[0], dest, ignore=ignore)
    run("uv", "pip", "install", "--python-version", PYTHON, "--python-platform", wheels, "--only-binary", ":all:",
        "--target", str(dest / packages), "-r", str(ROOT / "labs" / "manipulators" / "requirements.txt"))


def add_labs(dest: Path) -> None:
    for name in run("git", "ls-files", "-z", "labs", cwd=ROOT).split("\0"):
        if name:
            (dest / name).parent.mkdir(parents=True, exist_ok=True)
            shutil.copy(ROOT / name, dest / name)


def pack(folder: Path, target: Path) -> None:
    with zipfile.ZipFile(target, "w", zipfile.ZIP_DEFLATED, compresslevel=6) as z:
        for path in sorted(folder.rglob("*")):
            if path.is_file():
                z.write(path, path.relative_to(folder.parent))  # keeps "may run" on Mac and Linux


def build(system: str, site: Path, dist: Path, version: str) -> Path:
    with tempfile.TemporaryDirectory() as t:
        tmp = Path(t)
        folder = tmp / FOLDER
        shutil.copytree(site, folder / "site")
        add_labs(folder)
        add_python(system, folder / "python", tmp / "uv")
        shutil.copytree(FILES / "app", folder / "app", ignore=shutil.ignore_patterns("__pycache__"))
        course, labs = STARTERS[system]
        for name in (course, labs):
            shutil.copy(FILES / system / name, folder / name)
        for name in ("LICENSE", "LICENSE-CONTENT"):
            shutil.copy(ROOT / name, folder / name)
        text = READ_ME.format(course=course, labs=labs, version=version)
        (folder / "READ ME FIRST.txt").write_text(text, encoding="utf-8", newline="\r\n" if system == "windows" else "\n")
        dist.mkdir(parents=True, exist_ok=True)
        target = dist / f"devjourney-{system}.zip"
        pack(folder, target)
    print(f"{target} ({os.path.getsize(target) / 1e6:.0f} MB)")
    return target


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("systems", nargs="+", choices=SYSTEMS)
    p.add_argument("--site", type=Path, default=ROOT / "out")
    p.add_argument("--dist", type=Path, default=ROOT / "dist")
    args = p.parse_args()
    if not (args.site / "index.html").is_file():
        raise SystemExit(f"{args.site} has no index.html. Run `npm run build` first.")
    version = run("git", "log", "-1", "--format=%cd (%h)", "--date=short", cwd=ROOT).strip()
    with ThreadPoolExecutor() as pool:
        list(pool.map(lambda system: build(system, args.site, args.dist, version), args.systems))


if __name__ == "__main__":
    main()
