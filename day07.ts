import { addVectors, type Coord, readSplit, show } from './util.ts';

interface Node {
  label: string;
}

interface AbsoluteNode extends Node {
  position: Coord;
}

interface RelativeNode extends Node {
  d: Coord;
  peer: string;
}

interface BetweenNode extends Node {
  peerA: string;
  peerB: string;
}

type AnyNode = AbsoluteNode | RelativeNode | BetweenNode;

const absRe = /^([A-Z]+) is at (\d+),(\d+)$/;
const relRe = /^([A-Z]+) is ([+-]\d+),([+-]\d+) from ([A-Z]+)$/;
const betRe = /^([A-Z]+) is between ([A-Z]+) and ([A-Z]+)$/;

const parse = (x: string): AnyNode => {
  const absResult = absRe.exec(x);
  if (absResult) {
    return {
      label: absResult[1],
      position: [Number(absResult[2]), Number(absResult[3])],
    };
  }

  const relResult = relRe.exec(x);
  if (relResult) {
    return {
      label: relResult[1],
      d: [Number(relResult[2]), Number(relResult[3])],
      peer: relResult[4],
    };
  }

  const betResult = betRe.exec(x);
  if (betResult) {
    return {
      label: betResult[1],
      peerA: betResult[2],
      peerB: betResult[3],
    };
  }

  throw new Error(`Invalid input: ${x}`);
};

const input = (await readSplit(7, '\n', false)).map(parse);

const nodes = new Map<string, AnyNode>(input.map((x) => [x.label, x]));

const resolve = (nodeName: string): Coord => {
  const node = nodes.get(nodeName);
  if (!node) {
    throw new Error(`Node not found: ${nodeName}`);
  }
  if ('position' in node) {
    return node.position;
  }
  if ('d' in node) {
    return addVectors(resolve(node.peer), node.d);
  }
  const a = resolve(node.peerA);
  const b = resolve(node.peerB);
  return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
};

await show(resolve('SHOVEL').join(','));
