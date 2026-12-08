// ABOUTME: Command behind `npm run dates`: records the date and text fingerprint of every dated page of the
// ABOUTME: built site. Usage: node scripts/record-dates.ts <built folder> <dates record>
import { recordContentDates } from "./content-dates.ts";
import { readContentDates, writeContentDates } from "./content-dates-file.ts";

const root = process.argv[2] ?? "dist";
const datesFile = process.argv[3] ?? "content-dates.json";
const { record, problems } = recordContentDates(root, readContentDates(datesFile));
writeContentDates(datesFile, record);
for (const problem of problems) console.error(problem);
if (problems.length > 0) {
  console.error(`Dates not recorded for ${problems.length} page(s): set their date first`);
  process.exit(1);
}
console.error(`Dates recorded: ${Object.keys(record).length} page(s) in ${datesFile}`);
