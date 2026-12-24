/** The project on GitHub. */
export const REPO = "https://github.com/Shivaraj171-tech/devjourney";

/** GitHub's form for a mistake (.github/ISSUE_TEMPLATE/mistake.yml) with the page filled in. Holds the page's address and nothing about the learner. */
export function mistakeUrl(page: string): string {
  return `${REPO}/issues/new?${new URLSearchParams({ template: "mistake.yml", title: `Mistake on ${page}`, page })}`;
}
