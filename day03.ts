import { Coord, readSplit, show } from './util.ts';

const parse = (x: string) => x.split('');

const input = (await readSplit(3, '\n', false)).map(parse);

const isCorner = ([x, y]: Coord) => input[x][y] === '#';

const isSquare = ([x, y]: Coord, size: number) =>
  isCorner([x, y]) && isCorner([x + size - 1, y]) &&
  isCorner([x, y + size - 1]) && isCorner([x + size - 1, y + size - 1]);

let count = 0;
for (let x = 0; x < input.length; ++x) {
  for (let y = 0; y < input[x].length; ++y) {
    for (
      let size = 2;
      size <= Math.min(input.length - x, input[x].length - y);
      ++size
    ) {
      if (isSquare([x, y], size)) {
        ++count;
      }
    }
  }
}

await show(count);

const isSquare2 = ([x, y]: Coord, [dx, dy]: number) =>
  (dx > 0 || dy > 0) &&
  isCorner([x, y]) && isCorner([x + dx, y + dy]) &&
  isCorner([x, y + size - 1]) && isCorner([x + size - 1, y + size - 1]);
