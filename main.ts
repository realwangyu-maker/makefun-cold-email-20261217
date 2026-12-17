import { existsSync, mkdirSync, writeFileSync, chmodSync } from "node:fs";

// One reusable cold email formula, at most 1000 characters: three short
// subject variants, a two-sentence personalized opener with obvious
// placeholders, one low-friction call to action, and a day-3 follow-up.
const ENTRY = `SUBJECT — pick one:
1. {{Company}} + {{result}} in {{timeframe}}?
2. Quick idea for {{Company}}'s {{pain point}}
3. {{First name}}, worth a look?

Hi {{First name}} — saw {{Company}} {{trigger: hiring / launch / post}}. Most {{role}}s tell us {{pain point}} costs them {{time/money}}.
We help {{similar companies}} {{outcome}} without {{usual hassle}} — {{proof: customer + result}}.
Open to 15 minutes to see how it would work for {{Company}}? If not, I can send a two-line summary instead.
— {{Your name}}, {{Title}} at {{Product}}
Tip: fill {{trigger}} with one real, recent fact; delete every {{ }} before sending.

FOLLOW-UP (day 3) — Subject: Re: {{subject above}}
{{First name}}, floating this up: want the two-line version, or should I close the loop? Either reply works.
— {{Your name}}`;

// The gate only accepts 1 to 1000 characters of non-blank UTF-8 text,
// so check the formula before writing it instead of shipping a bad entry.
if (ENTRY.length < 1 || ENTRY.length > 1000 || ENTRY.trim().length === 0) {
  throw new Error("entry must be 1 to 1000 characters, not only white space");
}
// Every {{placeholder}} must be closed, or a sender would ship raw braces.
const opens = ENTRY.split("{{").length - 1;
const closes = ENTRY.split("}}").length - 1;
if (opens === 0 || opens !== closes) {
  throw new Error("placeholders must be present and balanced");
}

function outputDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv && fromEnv.length > 0) return fromEnv;
  if (existsSync("/output")) return "/output";
  return "out";
}

const dir = outputDir();
mkdirSync(dir, { recursive: true });
const file = dir + "/entry.txt";
writeFileSync(file, ENTRY + "\n", "utf8");
chmodSync(file, 0o644);
