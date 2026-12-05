# Advent of Code 2026

Another year, Another AOC. 
Still in JS, because I basically quit code. I might do it in something else later, RUST, Go, whatever.  
This year I have a script to fetch everything. Lazyness you know.  
I started late this year. On day 5 I usually do them with someone, and both of us got caught in new jobs/positions.   
I should be able to get going by day 5 and keep it a daily thing. (I hope. new job is draining all my energy ;-;)  
  
## Setup

Requires Node 18+

```sh
cp .env.example .env
# edit .env and set AOC_SESSION (browser cookie value)
```

To get the cookie: log in to <https://adventofcode.com>, open DevTools →
Application → Cookies → `https://adventofcode.com` → copy the `session` value.

## How ti run.

```sh
# Scaffold days/day05.js and download inputs/day05.txt
node aoc.mjs init 5

# Write your solution, then:
node aoc.mjs run 5

# Test against the example from the puzzle description
# (put it in inputs/day05.sample.txt first)
node aoc.mjs run 5 --sample

# Rerun automatically every time you save the day file
node aoc.mjs run 5 --watch

# Compute part 1 and submit it
node aoc.mjs submit 5 1
```

`init`, `run`, and `submit` default to today's day during December.
Override the year with `--year 2025`.

You can also use npm scripts:

```sh
npm run init -- 5
npm run run -- 5 --sample
npm run submit -- 5 1
```

## Solution format

Each `days/dayNN.js` exports two functions. They receive the input as a string
(line endings normalized, trailing whitespace trimmed) and return the answer.

```js
export function part1(input) {
  return 42;
}

export function part2(input) {
  return 1337n;
}
```

Returning `null`/`undefined` is treated as "not implemented" and is skipped.

## Commands

| Command | Description |
| --- | --- |
| `node aoc.mjs init [day]` | Create the day file and fetch input |
| `node aoc.mjs fetch [day]` | Fetch input only |
| `node aoc.mjs run [day]` | Run part 1 and part 2 |
| `node aoc.mjs submit [day] [part]` | Run a part and submit the answer |
| `node aoc.mjs help` | Usage |

Options: `-p/--part`, `-s/--sample`, `-w/--watch`, `-y/--year`,
`-a/--answer`, `-f/--force`, `-h/--help`.

Notes:

- Puzzle inputs are written to `inputs/` and ignored by git, per AOC's request.
- You can submit a hand-computed answer with `--answer`:  
  `node aoc.mjs submit 5 1 --answer 12345`
- Wrong-answer cooldowns are reported by AOC; the script just relays the message.
