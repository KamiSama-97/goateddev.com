// ABOUTME: Command run after `astro build`: checks the built folder and fails the build on any problem.
// ABOUTME: Usage: node scripts/check-site.ts <built folder> [<dates record>]; without a record, dates are not checked.
import { checkContentDates } from "./content-dates.ts";
import { readContentDates } from "./content-dates-file.ts";
import { checkSite } from "./site-checks.ts";

const root = process.argv[2] ?? "dist";
const datesFile = process.argv[3];
const problems = [
  ...checkSite(root),
  ...(datesFile === undefined ? [] : checkContentDates(root, readContentDates(datesFile))),
];
for (const problem of problems) console.error(problem);
if (problems.length > 0) {
  console.error(`Site check failed: ${problems.length} problem(s) in ${root}`);
  process.exit(1);
}
console.error(`Site check passed: ${root}`);
