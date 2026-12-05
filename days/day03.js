// https://adventofcode.com/2026/day/3
//
// Export part1(input) and part2(input). `input` is the raw puzzle input as a
// string: CRLF normalized, trailing whitespace trimmed. Return the answer
// (string, number, or bigint).

export function parse(input) {
  return input.split('\n');
}

export function part1(input) {
  const lines = parse(input);
  // TODO
  const grid = input.trim().split('\n');
  const rows = grid.length;
  const cols = grid[0].length;
  let count = 0;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if(grid[r][c] !== '#') continue;

      for (let s = 1; r + s < rows && c + s < cols; s++) {
        if (grid[r][c + s] === "#" && grid[r + s][c] === "#" && grid[r + s][c + s] === "#") count++;
      }
    }
  }
  return count;
}

export function part2(input) {
  const lines = parse(input);
  // TODO
  const grid = input.trim().split('\n');
  const rows = grid.length;
  const cols = grid[0].length;
  let count = 0;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if(grid[r][c] !== '#') continue;
      for (let dr = 0; r + dr < rows; dr++) {
        for (let dc = 1; c + dc < cols; dc++) {
          const r3 = r + dc;
          const c3 = c - dr;

          const r4 = r + dr + dc;
          const c4 = c + dc - dr;

          if(r3 >= rows || r4 >= rows || c3 < 0 || c4 < 0) continue;

          if(grid[r + dr][c +dc] === "#" && grid[r3][c3] === "#" && grid[r4][c4] === "#") count++;
        }
      }
    }
  }
  return count;
}
