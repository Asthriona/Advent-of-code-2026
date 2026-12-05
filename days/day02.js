// https://adventofcode.com/2026/day/2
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
  // Planes go BRRRRR https://i.kym-cdn.com/photos/images/original/001/957/288/e4b.png
  let count = 0;
  const wayIds = { "r": 0, "o": 1, "y": 2, "g": 3, "b": 4, "v": 5 };
  const map = ['r', ...lines[0].split("")];
  for (let i = 0; i < map.length; i++) {
    const currentPost = map[i];
    const targetPos = map[i + 1];
    if (!targetPos) break;
    let movement = wayIds[targetPos] - wayIds[currentPost];
    if (movement <= 0) movement += 6;
    if (movement == NaN) return;
    count += movement;
    // console.log(`Current: ${currentPost}`);
    // console.log(`Target: ${targetPos}`);
    // console.log(`Movement: ${movement}`);

  }
  return count;
  return null;
}

export function part2(input) {
  const lines = parse(input);
  // TODO
  const waypoints = ['r', 'o', 'y', 'g', 'b', 'v'];
  const wayIds = { "r": 0, "o": 1, "y": 2, "g": 3, "b": 4, "v": 5 };
  const map = [...lines[0].split("")];
  let count = 0;
  let numberofYs = 0;
  let waypointCounts = { "r": 0, "o": 0, "y": 0, "g": 0, "b": 0, "v": 0 };
  for (let i = 0; i < map.length; i++) {
    if (map[i] == "y") numberofYs++;
    waypointCounts[map[i]]++;
  }
  console.log(`Number of Ys: ${numberofYs}`);
  // count how many movement we get from the waypointCounts.
  const order = ['r', 'v', 'b', 'g', 'y', 'o'];
  const sortedInput = order.map(c => c.repeat(waypointCounts[c])).join('');
  // console.log(sortedInput);

  return part1(sortedInput);
  return null;
}
