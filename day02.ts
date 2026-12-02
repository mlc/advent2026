import { type Pair, readSplit, show } from './util.ts';
import { MultiSet } from 'mnemonist';

const input: string = (await readSplit(2, '\n', false))[0];

const colors = 'roygbv';
const colorMap = colors.split('').reduce(
  (acc, color, i) => ({ ...acc, [color]: i }),
  {},
);

const inputNums = Array.from(input, (x) => colorMap[x]);

const distance = (from, to) => {
  let adv = (to % colors.length) - (from % colors.length);
  if (adv <= 0) {
    adv += colors.length;
  }
  return adv;
};

await show(inputNums.reduce((pos, num) => pos + distance(pos, num), 0));

const avails = MultiSet.from(inputNums);
let pos = 0;
while (avails.size > 0) {
  let best: Pair<number> = [-1, -1];
  avails.keys().forEach((key) => {
    const adv = distance(pos, key);
    if (best[0] < adv) {
      best = [adv, key];
    }
  });
  pos += best[0] + 6 * (avails.multiplicity(best[1]) - 1);
  avails.delete(best[1]);
}

await show(pos);
