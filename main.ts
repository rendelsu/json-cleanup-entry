import { mkdirSync, writeFileSync } from "node:fs";

const entry = `import { readFileSync } from "node:fs";

// The whole input is one JSON array of records.
const records = JSON.parse(readFileSync(0, "utf8"));

// One pass, indexed by id: the first record for an id wins,
// so a later duplicate is dropped with all its data.
const firstById = new Map();
for (const record of records) {
  if (!firstById.has(record.id)) {
    firstById.set(record.id, record);
  }
}
`;

const program = entry + `
// Ascending numeric id, negatives included. Comparing with
// < and > stays exact at the safe-integer extremes, where
// subtracting ids near +/-9007199254740991 can lose precision.
const cleaned = [...firstById.values()].sort((a, b) =>
  a.id < b.id ? -1 : a.id > b.id ? 1 : 0
);

// Records were stored exactly as parsed, so every field,
// nested or not, is preserved. Only the JSON array is printed.
process.stdout.write(JSON.stringify(cleaned) + "\\n");
`;

process.umask(0o022);
mkdirSync("/output", { recursive: true, mode: 0o755 });
writeFileSync("/output/entry.txt", program, "utf8");
