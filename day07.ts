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

const resolveReverse = (nodeName: string, pending: string[] = []): Coord => {
  console.log(nodeName, pending);
  const node = nodes.get(nodeName);
  const nextPending = [...pending, nodeName];
  if (node && 'position' in node) {
    return node.position;
  }
  if (node && 'd' in node && !pending.includes(node.peer)) {
    return addVectors(resolveReverse(node.peer, nextPending), node.d);
  }
  if (
    node && 'peerA' in node && !pending.includes(node.peerA) &&
    !pending.includes(node.peerB)
  ) {
    const a = resolveReverse(node.peerA, nextPending);
    const b = resolveReverse(node.peerB, nextPending);
    return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  }

  const dNode = input.find((node): node is RelativeNode =>
    'd' in node && node.peer === nodeName && !pending.includes(node.label)
  );
  if (dNode) {
    const peer = resolveReverse(dNode.label, nextPending);
    return [peer[0] - dNode.d[0], peer[1] - dNode.d[1]];
  }

  const avgNodeA = input.find((node): node is BetweenNode =>
    'peerA' in node && node.peerA === nodeName &&
    !pending.includes(node.label) && !pending.includes(node.peerB)
  );
  if (avgNodeA) {
    const mainPeer = resolveReverse(avgNodeA.label, nextPending);
    const peerB = resolveReverse(avgNodeA.peerB, nextPending);
    // main = (a+b)/2
    // a = b - 2main
    return [peerB[0] - 2 * mainPeer[0], peerB[1] - 2 * mainPeer[1]];
  }
  const avgNodeB = input.find((node): node is BetweenNode =>
    'peerB' in node && node.peerB === nodeName &&
    !pending.includes(node.label) && !pending.includes(node.peerA)
  );
  if (avgNodeB) {
    const mainPeer = resolveReverse(avgNodeA.label, nextPending);
    const peerA = resolveReverse(avgNodeA.peerA, nextPending);
    return [peerA[0] - 2 * mainPeer[0], peerA[1] - 2 * mainPeer[1]];
  }

  throw new Error(`Node not found: ${nodeName}`);
};

await show(resolveReverse('X').join(','));
