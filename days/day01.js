// https://adventofcode.com/2026/day/1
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
  let ids = {};
  for(let i = 0; i < lines.length; i++) {
    if(ids[lines[i]]) {
      ids[lines[i]]++;
    } else {
      ids[lines[i]] = 1;
    }
  }
    let sortedIds = Object.entries(ids).sort((a, b) => b[1] - a[1]);
    // console.log(sortedIds);
    if(sortedIds.length >= 3) {
      let mostSeen = sortedIds.slice(0, 3).map(id => id[0]).join(',');
      // console.log(mostSeen);
      let result = sortedIds.slice(0, 3).reduce((acc, id) => acc * parseInt(id[0]), 1);
      return result;
    }
  return null;
}

export function part2(input) {
  const lines = parse(input);
  // TODO
  let ids = {};
  for(let i = 0; i < lines.length; i++) {
    if(ids[lines[i]]) {
      ids[lines[i]]++;
    } else {
      ids[lines[i]] = 1;
    }
  }
    let sortedIds = Object.entries(ids).sort((a, b) => a[1] - b[1]);
    // console.log(sortedIds);
    if(sortedIds.length >= 3) {
      let mostSeen = sortedIds.slice(0, 3).map(id => id[0]).join(',');
      // console.log(mostSeen);
      let result = sortedIds.slice(0, 3).reduce((acc, id) => acc * parseInt(id[0]), 1);
      return result;
    }
  return null;
}
