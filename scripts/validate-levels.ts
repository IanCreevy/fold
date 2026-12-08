import { writeFileSync } from "node:fs";
import { buildCampaign } from "../src/game/levelGen";
import { geometricProof, simulateSolution } from "../src/game/verify";

const LEVELS = buildCampaign();
const physFail: number[] = [];
const bothFail: number[] = [];

for (const level of LEVELS) {
  const phys = simulateSolution(level).ok;
  const geo = geometricProof(level);
  if (!phys) physFail.push(level.id);
  if (!phys && !geo) bothFail.push(level.id);
}

console.log(`Checked ${LEVELS.length} levels.`);
console.log(`Physics solution failures: ${physFail.length}`, physFail.slice(0, 30));
console.log(`No proof at all: ${bothFail.length}`, bothFail.slice(0, 20));

const oneCrease = LEVELS.filter((level) => level.section === "oneCrease");
const badCrease = oneCrease.filter(
  (level) =>
    (level.solutionFolds?.length ?? 0) !== 1 ||
    (level.trampolineBands?.length ?? 0) > 0 ||
    (level.blockers?.length ?? 0) > 0 ||
    level.hint === "Fold the gap upward into a bridge, then press Go.",
);
console.log(
  `One Crease: ${oneCrease.length}`,
  oneCrease.map((level) => `${level.id} ${level.name} fold ${level.solutionFolds?.[0]?.x ?? "?"}`),
);

if (bothFail.length || physFail.length || oneCrease.length !== 10 || badCrease.length) {
  console.error("FATAL: every level must clear headless physics with its recorded solution.");
  if (badCrease.length) {
    console.error(
      "One Crease levels must be a single fold with no springs or walls.",
      badCrease.map((level) => level.id),
    );
  }
  process.exit(1);
}

writeFileSync(new URL("../src/game/campaign.json", import.meta.url), JSON.stringify(LEVELS));
console.log("OK — every level has a physics-verified solution (bridge restore and/or bounce).");
