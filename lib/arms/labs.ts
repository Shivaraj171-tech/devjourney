// The laptop labs (labs/manipulators), read from their own list in catalog.py so that the page
// /robot-arms/laptop/ can't fall behind it. Pure; unit-tested in lib/__tests__/armsLabs.test.ts.

export type LaptopLab = { number: number; folder: string; module: number; title: string; mujoco: boolean };

export function parseLabs(catalog: string): LaptopLab[] {
  const entry = /Lab\("lab(\d+)",\s*"(\w+)",\s*(\d+),\s*"([^"]+)",\s*\d+(,\s*needs_mujoco=True)?/g;
  return [...catalog.matchAll(entry)].map((m) => ({ number: Number(m[1]), folder: m[2], module: Number(m[3]), title: m[4], mujoco: !!m[5] }));
}
