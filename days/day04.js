// https://adventofcode.com/2026/day/4
//
// Export part1(input) and part2(input). `input` is the raw puzzle input as a
// string: CRLF normalized, trailing whitespace trimmed. Return the answer
// (string, number, or bigint).

export function parse(input) {
  return input.split('\n');
}

export function part1(input) {
  const lines = input.trim().split('\n');
  let total = 0;

  for (const line of lines) {
    const len = line.length;

    for (let p = 1; p <= len; p++) {
      const slotChar = new Array(p).fill(null);
      let valid = true;

      for (let i = 0; i < len; i++) {
        const ch = line[i];
        if (ch === '?') continue;

        const slot = i % p;
        if (slotChar[slot] === null) {
          slotChar[slot] = ch;
        } else if (slotChar[slot] !== ch) {
          valid = false;
          break;
        }
      }

      if (valid) {
        total += p;
        break;
      }
    }
  }

  return total;
}

export function part2(input) {
  const line = input.replace(/[\r\n]+/g, '');
  const len = line.length;

  for (let p = 1; p <= len; p++) {
    const slotChar = new Array(p).fill(null);
    let valid = true;

    for (let i = 0; i < len; i++) {
      const ch = line[i];
      if (ch === '?') continue;

      const slot = i % p;
      if (slotChar[slot] === null) {
        slotChar[slot] = ch;
      } else if (slotChar[slot] !== ch) {
        valid = false;
        break;
      }
    }

    if (valid) {
      return p;
    }
  }

  return null;
}
