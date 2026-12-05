#!/usr/bin/env node
// Tiny Advent of Code helper. No dependencies, Node 18+.
//
//   node aoc.mjs init 5          scaffold days/day05.js + fetch inputs/day05.txt
//   node aoc.mjs run 5           run part1 + part2
//   node aoc.mjs run 5 -s        run against inputs/day05.sample.txt
//   node aoc.mjs run 5 -w        rerun on save
//   node aoc.mjs submit 5 1      compute part1 and submit it
//   node aoc.mjs fetch 5         only fetch the input
//
// Config lives in .env (see .env.example).

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const DAYS_DIR = path.join(ROOT, 'days');
const INPUTS_DIR = path.join(ROOT, 'inputs');
const TEMPLATE_FILE = path.join(ROOT, 'template.js');

loadEnv(path.join(ROOT, '.env'));

const useColor = process.stdout.isTTY && !process.env.NO_COLOR;
const ansi = (code) => (value) => (useColor ? `\x1b[${code}m${value}\x1b[0m` : String(value));
const bold = ansi('1');
const dim = ansi('2');
const red = ansi('31');
const green = ansi('32');
const yellow = ansi('33');
const cyan = ansi('36');
const magenta = ansi('35');

// ---------------------------------------------------------------------------
// Config
// ---------------------------------------------------------------------------

function loadEnv(file) {
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    const match = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (!match) continue;
    const [, key, raw] = match;
    let value = raw;
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (process.env[key] === undefined) process.env[key] = value;
  }
}

function session() {
  let value = (process.env.AOC_SESSION || '').trim();
  if (!value) {
    throw new Error(
      'AOC_SESSION is not set. Copy .env.example to .env and paste your session cookie.'
    );
  }
  value = value.replace(/^session=/, '').replace(/^["']|["']$/g, '');
  return value;
}

function userAgent() {
  return (
    process.env.AOC_USER_AGENT ||
    'github.com/your-username/advent-of-code (node aoc helper)'
  );
}

function baseHeaders() {
  return {
    'user-agent': userAgent(),
    accept: 'text/html,application/xhtml+xml,text/plain',
    cookie: `session=${session()}`,
  };
}

function defaultYear() {
  const now = new Date();
  // AOC happens in December; in Jan-Jun you're probably still finishing last year.
  return now.getMonth() === 11 ? now.getFullYear() : now.getFullYear() - 1;
}

function defaultDay() {
  const now = new Date();
  return now.getMonth() === 11 ? now.getDate() : null;
}

// ---------------------------------------------------------------------------
// Paths / args
// ---------------------------------------------------------------------------

const pad = (day) => String(day).padStart(2, '0');
const dayFile = (day) => path.join(DAYS_DIR, `day${pad(day)}.js`);
const inputFile = (day) => path.join(INPUTS_DIR, `day${pad(day)}.txt`);
const sampleFile = (day) => path.join(INPUTS_DIR, `day${pad(day)}.sample.txt`);
const rel = (file) => path.relative(ROOT, file) || file;

const SHORT_FLAGS = {
  p: 'part',
  s: 'sample',
  w: 'watch',
  y: 'year',
  f: 'force',
  a: 'answer',
  h: 'help',
};

const VALUE_FLAGS = new Set(['part', 'year', 'answer']);

function parseArgs(argv) {
  const flags = {};
  const positionals = [];

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];

    if (arg === '--') {
      positionals.push(...argv.slice(i + 1));
      break;
    }

    if (arg.startsWith('--')) {
      let [key, value] = arg.slice(2).split('=');
      if (value === undefined) {
        const next = argv[i + 1];
        if (next !== undefined && !next.startsWith('-')) {
          value = next;
          i++;
        } else {
          value = true;
        }
      }
      flags[key] = value;
      continue;
    }

    if (arg.startsWith('-') && arg.length > 1) {
      const chars = arg.slice(1);
      for (let j = 0; j < chars.length; j++) {
        const key = SHORT_FLAGS[chars[j]];
        if (!key) {
          flags[chars[j]] = true;
          continue;
        }
        const rest = chars.slice(j + 1);
        if (rest) {
          flags[key] = rest;
          j = chars.length;
        } else if (VALUE_FLAGS.has(key)) {
          const next = argv[i + 1];
          if (next !== undefined && !next.startsWith('-')) {
            flags[key] = next;
            i++;
          } else {
            flags[key] = true;
          }
        } else {
          flags[key] = true;
        }
      }
      continue;
    }

    positionals.push(arg);
  }

  return { positionals, flags };
}

function resolveYear(flags) {
  const raw = flags.year ?? process.env.AOC_YEAR;
  if (raw === undefined) return defaultYear();
  const year = Number(raw);
  if (!Number.isInteger(year) || year < 2015) {
    fail(`Invalid year "${raw}".`);
  }
  return year;
}

function resolveDay(raw) {
  if (raw === undefined || raw === 'today') {
    const day = defaultDay();
    if (!day) {
      fail('No day given (and it is not December). Usage: aoc.mjs run <day>');
    }
    return day;
  }
  const day = Number(raw);
  if (!Number.isInteger(day) || day < 1 || day > 25) {
    fail(`Invalid day "${raw}". Day must be 1-25.`);
  }
  return day;
}

function resolvePart(raw) {
  const part = Number(raw ?? 1);
  if (part !== 1 && part !== 2) fail(`Invalid part "${raw}". Part must be 1 or 2.`);
  return part;
}

// ---------------------------------------------------------------------------
// Output helpers
// ---------------------------------------------------------------------------

function fail(message) {
  console.error(`${red('error')} ${message}`);
  process.exit(1);
}

function ok(message) {
  console.log(`${green('ok')} ${message}`);
}

function warn(message) {
  console.log(`${yellow('warn')} ${message}`);
}

function info(message) {
  console.log(`${cyan('info')} ${message}`);
}

function formatAnswer(answer) {
  if (typeof answer === 'string') return answer;
  if (['number', 'bigint', 'boolean'].includes(typeof answer)) return String(answer);
  return JSON.stringify(answer);
}

function formatMs(ms) {
  return ms < 1 ? `${(ms * 1000).toFixed(0)}µs` : `${ms.toFixed(1)}ms`;
}

// ---------------------------------------------------------------------------
// AOC network
// ---------------------------------------------------------------------------

function looksLikeHtml(text) {
  return /^\s*<(!doctype|html)/i.test(text);
}

async function fetchInput(day, year) {
  const url = `https://adventofcode.com/${year}/day/${day}/input`;
  let res;
  try {
    res = await fetch(url, { headers: baseHeaders() });
  } catch (err) {
    throw new Error(`Network error fetching input: ${err.message}`);
  }

  const text = await res.text();

  if (!res.ok) {
    if (res.status === 400) {
      throw new Error(`Day ${day} of ${year} is not unlocked yet (HTTP 400).`);
    }
    if (res.status === 404) {
      throw new Error(`No input found for day ${day} of ${year} (HTTP 404). Check the year/day.`);
    }
    if (res.status === 500) {
      throw new Error('AOC returned HTTP 500. Try again in a moment.');
    }
    throw new Error(`Failed to fetch input: HTTP ${res.status} ${res.statusText}`);
  }

  if (looksLikeHtml(text)) {
    throw new Error(
      'AOC returned an HTML page instead of the input. Check AOC_SESSION in .env.'
    );
  }

  fs.mkdirSync(INPUTS_DIR, { recursive: true });
  const file = inputFile(day);
  fs.writeFileSync(file, text.replace(/\r\n/g, '\n'));
  return file;
}

async function submitAnswer(day, year, part, answer) {
  const url = `https://adventofcode.com/${year}/day/${day}/answer`;
  const body = new URLSearchParams({
    level: String(part),
    answer: String(answer).trim(),
  });

  let res;
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: {
        ...baseHeaders(),
        'content-type': 'application/x-www-form-urlencoded',
        referer: `https://adventofcode.com/${year}/day/${day}`,
      },
      body,
    });
  } catch (err) {
    throw new Error(`Network error submitting answer: ${err.message}`);
  }

  const html = await res.text();
  if (!res.ok) {
    throw new Error(`Failed to submit: HTTP ${res.status} ${res.statusText}`);
  }

  const message = extractArticle(html);
  if (!message) {
    if (looksLikeHtml(html)) {
      throw new Error('Got a page without an answer message. Are you logged in?');
    }
    throw new Error('Could not parse the response from AOC.');
  }
  return message;
}

function decodeEntities(text) {
  const named = {
    amp: '&',
    lt: '<',
    gt: '>',
    quot: '"',
    apos: "'",
    nbsp: ' ',
    ndash: '–',
    mdash: '—',
    hellip: '…',
  };
  return text
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&([a-z]+);/gi, (match, name) => named[name.toLowerCase()] ?? match);
}

export function extractArticle(html) {
  const match = html.match(/<article[^>]*>([\s\S]*?)<\/article>/i);
  if (!match) return '';
  return decodeEntities(
    match[1]
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(p|div|li|h[1-6])>/gi, '\n')
      .replace(/<[^>]*>/g, '')
  )
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s*\n+/g, '\n\n')
    .trim();
}

// ---------------------------------------------------------------------------
// Running solutions
// ---------------------------------------------------------------------------

async function loadDay(day, { bust = false } = {}) {
  const file = dayFile(day);
  if (!fs.existsSync(file)) {
    fail(`${rel(file)} does not exist. Run: node aoc.mjs init ${day}`);
  }
  const url = pathToFileURL(file).href + (bust ? `?t=${Date.now()}` : '');
  return import(url);
}

async function runOnce(day, year, flags) {
  const sample = Boolean(flags.sample);
  const file = sample ? sampleFile(day) : inputFile(day);

  if (!fs.existsSync(file)) {
    if (sample) {
      fail(
        `${rel(file)} not found. Create it and paste the example input from the puzzle.`
      );
    }
    fail(`${rel(file)} not found. Run: node aoc.mjs init ${day}`);
  }

  const input = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n').trimEnd();
  const mod = await loadDay(day, { bust: Boolean(flags.watch) });

  console.log(
    `\n${bold(`Day ${pad(day)} / ${year}`)}${sample ? dim(' (sample)') : ''}`
  );

  const parts = flags.part ? [resolvePart(flags.part)] : [1, 2];
  const answers = {};

  for (const part of parts) {
    const fn = mod[`part${part}`];
    if (typeof fn !== 'function') {
      warn(`part${part} is not exported from ${rel(dayFile(day))}`);
      continue;
    }

    const started = performance.now();
    try {
      const answer = await fn(input);
      const elapsed = performance.now() - started;

      if (answer === undefined || answer === null) {
        warn(`Part ${part}: not implemented (returned ${answer}) ${dim(formatMs(elapsed))}`);
        continue;
      }

      answers[part] = answer;
      console.log(`Part ${part}: ${green(formatAnswer(answer))} ${dim(formatMs(elapsed))}`);
    } catch (err) {
      const elapsed = performance.now() - started;
      console.log(`Part ${part}: ${red('threw')} ${dim(formatMs(elapsed))}`);
      console.error(err?.stack || err);
    }
  }

  return answers;
}

// ---------------------------------------------------------------------------
// Commands
// ---------------------------------------------------------------------------

function stampTemplate(year, day) {
  const template = fs.readFileSync(TEMPLATE_FILE, 'utf8');
  return template
    .replaceAll('{{YEAR}}', String(year))
    .replaceAll('{{DAY}}', String(day))
    .replaceAll('{{DAY_PAD}}', pad(day));
}

async function cmdInit(day, year, flags) {
  fs.mkdirSync(DAYS_DIR, { recursive: true });
  fs.mkdirSync(INPUTS_DIR, { recursive: true });

  const file = dayFile(day);
  if (fs.existsSync(file) && !flags.force) {
    warn(`${rel(file)} already exists (use --force to overwrite)`);
  } else {
    fs.writeFileSync(file, stampTemplate(year, day));
    ok(`Created ${rel(file)}`);
  }

  if (!fs.existsSync(inputFile(day))) {
    try {
      const fetched = await fetchInput(day, year);
      ok(`Fetched ${rel(fetched)}`);
    } catch (err) {
      warn(err.message);
      info('The day file was still created; you can fetch later with:');
      console.log(`  node aoc.mjs fetch ${day}`);
    }
  } else {
    info(`${rel(inputFile(day))} already exists, not refetching.`);
  }

  console.log(`\nNext:`);
  console.log(`  ${dim('$')} node aoc.mjs run ${day}`);
}

async function cmdFetch(day, year) {
  const file = await fetchInput(day, year);
  ok(`Saved ${rel(file)} (${fs.statSync(file).size} bytes)`);
}

async function cmdRun(day, year, flags) {
  await runOnce(day, year, flags);
  if (!flags.watch) return;

  const file = dayFile(day);
  info(`Watching ${rel(file)} for changes (Ctrl+C to stop)…`);

  let timer = null;
  fs.watch(file, () => {
    clearTimeout(timer);
    timer = setTimeout(async () => {
      if (process.stdout.isTTY) process.stdout.write('\x1b[2J\x1b[H');
      try {
        await runOnce(day, year, flags);
      } catch (err) {
        console.error(`${red('error')} ${err.message}`);
      }
    }, 100);
  });
}

async function cmdSubmit(day, partArg, year, flags) {
  const part = resolvePart(partArg ?? flags.part);
  let answer = flags.answer;

  if (answer === undefined) {
    if (flags.sample) fail('Refusing to submit an answer computed from sample input.');
    const answers = await runOnce(day, year, { part: String(part) });
    answer = answers[part];
    if (answer === undefined) {
      fail(`Part ${part} did not produce an answer, so there is nothing to submit.`);
    }
  }

  console.log(`\nSubmitting day ${day} part ${part}: ${bold(formatAnswer(answer))}`);
  const message = await submitAnswer(day, year, part, answer);

  console.log(`\n${message}\n`);
  console.log(dim('— adventofcode.com'));

  if (/right answer/i.test(message)) {
    console.log(green(bold('Correct!')));
  } else if (/not the right answer/i.test(message)) {
    console.log(red(bold('Wrong answer.')));
    process.exitCode = 1;
  } else if (/too recently/i.test(message)) {
    console.log(yellow(bold('Rate limited — wait before trying again.')));
    process.exitCode = 1;
  } else if (/already (complete|solved)/i.test(message)) {
    console.log(yellow(bold('This part is already solved.')));
  } else if (/don.t seem to be solving the right level/i.test(message)) {
    console.log(yellow(bold('Wrong level — that part is already solved or not unlocked.')));
    process.exitCode = 1;
  }
}

function printHelp() {
  console.log(`
${bold('Advent of Code helper')}

${bold('Usage')}
  node aoc.mjs <command> [day] [options]

${bold('Commands')}
  init [day]              Create days/dayNN.js and fetch its input
  fetch [day]             Download inputs/dayNN.txt
  run [day]               Run part1 and part2 against the real input
  submit [day] [part]     Run a part and submit its answer
  help                    Show this help

${bold('Options')}
  -p, --part <1|2>        Only run one part
  -s, --sample            Use inputs/dayNN.sample.txt
  -w, --watch             Rerun when the day file changes
  -y, --year <year>       Override the puzzle year
  -a, --answer <value>    Submit this answer instead of running
  -f, --force             Overwrite the day file on init
      --help              Show this help

${bold('Configuration (.env)')}
  AOC_SESSION             Required for fetch/submit (your browser session cookie)
  AOC_YEAR                Optional default year
  AOC_USER_AGENT          Optional User-Agent string

${bold('Examples')}
  node aoc.mjs init 5
  node aoc.mjs run 5 --sample
  node aoc.mjs run 5 --watch
  node aoc.mjs submit 5 1
`);
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
  const { positionals, flags } = parseArgs(process.argv.slice(2));
  const command = positionals[0] ?? (flags.help ? 'help' : 'help');

  if (flags.help || command === 'help') {
    printHelp();
    return;
  }

  const year = resolveYear(flags);

  switch (command) {
    case 'init': {
      const day = resolveDay(positionals[1]);
      await cmdInit(day, year, flags);
      break;
    }
    case 'fetch': {
      const day = resolveDay(positionals[1]);
      await cmdFetch(day, year);
      break;
    }
    case 'run': {
      const day = resolveDay(positionals[1]);
      await cmdRun(day, year, flags);
      break;
    }
    case 'submit': {
      const day = resolveDay(positionals[1]);
      await cmdSubmit(day, positionals[2], year, flags);
      break;
    }
    default:
      fail(`Unknown command "${command}". Run: node aoc.mjs help`);
  }
}

const invokedDirectly =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (invokedDirectly) {
  main().catch((err) => {
    console.error(`${red('error')} ${err.message}`);
    if (process.env.DEBUG) console.error(err.stack);
    process.exit(1);
  });
}
