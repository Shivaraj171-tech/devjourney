/** The project on GitHub. */
export const REPO = "https://github.com/Shivaraj171-tech/devjourney";

/** GitHub's form for a mistake (.github/ISSUE_TEMPLATE/mistake.yml) with the page filled in. Holds the page's address and nothing about the learner. */
export function mistakeUrl(page: string): string {
  return `${REPO}/issues/new?${new URLSearchParams({ template: "mistake.yml", title: `Mistake on ${page}`, page })}`;
}

/** The zip for one system (windows, mac or linux), published by .github/workflows/desktop.yml. */
export function zipUrl(system: string): string {
  return `${REPO}/releases/download/pc/devjourney-${system}.zip`;
}
