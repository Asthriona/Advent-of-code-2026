// https://adventofcode.com/2026/day/5
//
// Export part1(input) and part2(input). `input` is the raw puzzle input as a
// string: CRLF normalized, trailing whitespace trimmed. Return the answer
// (string, number, or bigint).

export function parse(input) {
  return input.split('\n');
}

export function part1(input) {
  const tokens = input.trim().match(/\[[^\]]+\]/g) ?? [];
  const buttons = tokens.map((raw) => {
    const inner = raw.slice(1, -1);
    if(inner === 'oct') return (n) => Number(n.toString(8));
    if(inner === 'bksp') return (n) => Math.floor(n / 10);
    if(inner.startsWith('*')) return (n) => n * Number(inner.slice(1));
    if(inner.startsWith('/')) return (n) => Math.floor(n / Number(inner.slice(1)));
    if(inner.includes('->')) {
      const [from, to] = inner.split('->');
      return (n) => Number(String(n).replaceAll(from, to));
    }

    const appendVal = Number(inner);
    const scale = 10 ** inner.length;
    return (n) => (n === 0 ? appendVal : n * scale + appendVal);
  });

  const reachable = new Set([0]);
  for (let press = 0; press < 3; press++) {
    for (const val of [...reachable]){
      for (const fn of buttons) reachable.add(fn(val));
    }
  }
  let sum = 0;
  for (const nim of reachable) sum += nim;
  return sum;
}

export function part2(input) {
    const tokens = input.trim().match(/\[[^\]]+\]/g) ?? [];
  const buttons = tokens.map((raw) => {
    const inner = raw.slice(1, -1);
    if(inner === 'oct') return (n) => Number(n.toString(8));
    if(inner === 'bksp') return (n) => Math.floor(n / 10);
    if(inner.startsWith('*')) return (n) => n * Number(inner.slice(1));
    if(inner.startsWith('/')) return (n) => Math.floor(n / Number(inner.slice(1)));
    if(inner.includes('->')) {
      const [from, to] = inner.split('->');
      return (n) => Number(String(n).replaceAll(from, to));
    }

    const appendVal = Number(inner);
    const scale = 10 ** inner.length;
    return (n) => (n === 0 ? appendVal : n * scale + appendVal);
  });

  const seen = new Set([0]);
  const queue = [0];

  for (let head = 0; head < queue.length; head++) {
    const val = queue[head];
    for (let i = 0; i < buttons.length; i++) {
      const next = buttons[i](val);
      if(next < 0 || next > 9999 || seen.has(next)) continue;
      seen.add(next);
      queue.push(next);
    }
  }
  let sum = 0;
  for (const num of seen) sum += num;
  return sum;
}
