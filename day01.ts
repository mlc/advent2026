import { MultiSet } from 'mnemonist';
import { productBy, readSplit, show } from './util.ts';

const input = (await readSplit(1, '\n', false)).map(Number);

const ms = MultiSet.from(input);
const top3 = productBy(ms.top(3), ([a, _]) => a);

await show(top3);

const byBottom = Array.from(ms.multiplicities()).toSorted(([, a], [, b]) =>
  a - b
);
const bottom3 = productBy(byBottom.slice(0, 3), ([a, _]) => a);

await show(bottom3);
