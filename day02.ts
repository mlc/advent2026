import { readSplit, show } from './util.ts';
import {MultiSet} from "mnemonist";

const input: string = (await readSplit(2, '\n', false))[0];

const colors = 'roygbv';
const colorMap = colors.split('').reduce((acc, color, i) => ({ ...acc, [color]: i }), {});

const inputNums = Array.from(input, (x) => colorMap[x]);

const distance = (from, to) => {
  let adv = (to % colors.length) - (from % colors.length);
  if (adv <= 0) {
    adv += colors.length;
  }
  return adv;
}

let pos = 0;
inputNums.forEach(n => {
  const curCol = pos % colors.length;
  pos += distance(curCol, n);
})

await show(pos);

const avails = MultiSet.from(inputNums);
pos = 0;
while (avails.size > 0) {
  let best: Pair<number> = [-1, -1];
  avails.keys().forEach((key) => {
    const adv = distance(pos, key);
    if (best[0] < adv) {
      best = [adv, key];
    }
  });
  pos += best[0];
  avails.remove(best[1]);
}

await show(pos);