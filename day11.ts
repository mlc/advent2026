import { readSplit, show } from './util.ts';

interface Op {
  acc: number;
  minus: boolean;
  cmp: '<' | '>' | undefined;
  val: number | undefined;
}

const parser =
  /^acc = (?:acc \+ (-?[0-9]+)|(-?[0-9]+) - acc)(?: if acc ([<>]) (-?[0-9]+))?$/;

const parse = (x: string): Op => {
  const re = parser.exec(x);
  if (!re) {
    throw new Error(`Invalid input: ${x}`);
  }
  return {
    acc: re[1] ? +re[1] : +re[2],
    minus: typeof re[2] === 'string',
    cmp: re[3] as Op['cmp'],
    val: re[4] ? +re[4] : undefined,
  };
};

const input = (await readSplit(11, '\n', false)).map(parse);

const evalOp = (acc: number, op: Op): number => {
  if (op.cmp === '<' && typeof op.val === 'number') {
    if (!(acc < op.val)) {
      return acc;
    }
  }
  if (op.cmp === '>' && typeof op.val === 'number') {
    if (!(acc > op.val)) {
      return acc;
    }
  }
  return op.minus ? op.acc - acc : acc + op.acc;
};

await show(input.reduce(evalOp, 2026));
