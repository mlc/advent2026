import { getNums, readSplit, show } from './util.ts';
import { UndirectedGraph } from 'graphology';

const input = (await readSplit(6, '\n', false)).map((i) => getNums(i));

const graph = new UndirectedGraph();

for (const row of input) {
  const [src, ...targets] = row;
  for (const target of targets) {
    graph.mergeEdge(src, target);
  }
}

const corner = graph.nodes().find((n) => graph.degree(n) === 2);

const used = new Set([corner]);
const result: string[][] = Array.from(
  { length: 41 },
  () => Array.from({ length: 41 }, () => ''),
);

result[0][0] = corner!;
for (let i = 1; i < 41; ++i) {
  const candidates = graph.neighbors(result[0][i - 1]);
  const next = candidates.find((n) =>
    !used.has(n) && graph.degree(n) === (i === 40 ? 2 : 3)
  );
  result[0][i] = next!;
  used.add(next);
}
for (let i = 1; i < 41; ++i) {
  const candidates0 = graph.neighbors(result[i - 1][0]);
  const next0 = candidates0.find((n) =>
    !used.has(n) && graph.degree(n) === (i === 40 ? 2 : 3)
  );
  result[i][0] = next0!;
  used.add(next0);
  for (let j = 1; j < 41; ++j) {
    const ca = graph.neighbors(result[i][j - 1]);
    const cb = graph.neighbors(result[i - 1][j]);
    const next = ca.find((n) => !used.has(n) && cb.includes(n));
    result[i][j] = next!;
    used.add(next);
  }
}

await show(result[20][20]);

const coordsOf = (grid: readonly string[][], target: string) => {
  for (let i = 0; i < grid.length; ++i) {
    for (let j = 0; j < grid[i].length; ++j) {
      if (grid[i][j] === target) {
        return [i, j];
      }
    }
  }
  throw new Error(`Target ${target} not found`);
};

const rot90 = <T>(orig: readonly T[][]): T[][] =>
  orig[0].map((_, i) => orig.map((row) => row[i]).reverse());

const flip = <T>(orig: readonly T[][]): T[][] =>
  orig.map((row) => row.toReversed());

const g0 = result;
const g1 = rot90(g0);
const g2 = rot90(g1);
const g3 = rot90(g2);
const grids = [g0, g1, g2, g3, flip(g0), flip(g1), flip(g2), flip(g3)];

const rightGrid = grids.find((g) => {
  const [x1, y1] = coordsOf(g, '1');
  const [x2, y2] = coordsOf(g, '2');
  const [x3, y3] = coordsOf(g, '3');
  return x1 - x2 === (47 - 29) && y1 - y2 === (30 - 59) &&
    x2 - x3 === (29 - 56) && y2 - y3 === (59 - 35);
});

if (!rightGrid) {
  throw new Error('Right grid not found');
}

const [x1, y1] = coordsOf(rightGrid, '1');
const [x2026, y2026] = coordsOf(rightGrid, '2026');
await show([x2026 + (47 - x1), y2026 + (30 - y1)].join(','));
