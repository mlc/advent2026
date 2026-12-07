import { addVectors, type Coord, readSplit, show } from './util.ts';
import { DirectedGraph } from 'graphology';
import { topologicalSort } from 'npm:graphology-dag@0.4.1';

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

const resolved = new Map<string, AbsoluteNode>();
const all = new Map<string, AnyNode>();
const graph = new DirectedGraph();
input.forEach((node) => {
  all.set(node.label, node);
  if ('position' in node) {
    resolved.set(node.label, node);
  } else if ('peer' in node) {
    graph.mergeEdge(node.label, node.peer);
  } else {
    graph.mergeEdge(node.label, node.peerA);
    graph.mergeEdge(node.label, node.peerB);
  }
});

for (const node of topologicalSort(graph).toReversed()) {
  const base = all.get(node);
  if (!base) {
    continue;
  }
  if (resolved.get(node)) {
    continue;
  }
  if ('peer' in base) {
    const resolvedPeer = resolved.get(base.peer);
    if (!resolvedPeer) {
      continue;
    }
    resolved.set(node, {
      label: node,
      position: addVectors(resolvedPeer.position, base.d) as Coord,
    });
  } else if ('peerA' in base) {
    const resolvedPeerA = resolved.get(base.peerA);
    if (!resolvedPeerA) {
      continue;
    }
    const resolvedPeerB = resolved.get(base.peerB);
    if (!resolvedPeerB) {
      continue;
    }
    resolved.set(node, {
      label: node,
      position: [
        (resolvedPeerA.position[0] + resolvedPeerB.position[0]) / 2,
        (resolvedPeerA.position[1] + resolvedPeerB.position[1]) / 2,
      ],
    });
  } else {
    throw new Error('wtf');
  }
}

await show(resolved.get('SHOVEL').position.join(','));
