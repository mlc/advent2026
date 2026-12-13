import { readSplit, show, sumBy } from './util.ts';

const input = (await readSplit(5, ' ', false)).map((s) =>
  s.substring(1, s.length - 1)
);

const apply = (a: number, op: string): number => {
  if (/^[0-9]+$/.test(op)) {
    return a * 10 + parseInt(op);
  } else if (op[0] === '*') {
    return a * parseInt(op.substring(1));
  } else if (op[0] === '/') {
    return Math.floor(a / parseInt(op.substring(1)));
  } else if (op.indexOf('->') !== -1) {
    const [from, to] = op.split('->');
    return parseInt(a.toString().replaceAll(from, to));
  } else if (op === 'oct') {
    return parseInt(a.toString(8), 10);
  } else if (op === 'bksp') {
    return Math.floor(a / 10);
  } else {
    throw new Error(`Unknown op: ${op}`);
  }
};

const candidates = new Set<number>([0]);

for (let i = 0; i < 3; ++i) {
  for (const c of Array.from(candidates)) {
    for (const op of input) {
      candidates.add(apply(c, op));
    }
  }
}

await show(sumBy(Array.from(candidates)));

const safeApply = (a: number, op: string) => {
  const trial = apply(a, op);
  return trial <= 9999 ? trial : a;
};

while (true) {
  const cs = Array.from(candidates);
  for (const c of cs) {
    for (const op of input) {
      candidates.add(safeApply(c, op));
    }
  }
  if (cs.length === candidates.size) {
    break;
  }
}

await show(sumBy(Array.from(candidates)));
