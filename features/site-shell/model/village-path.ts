export const WORLD_WIDTH = 1440;
export const WORLD_HEIGHT = 900;
export const villagePoints = {
  libDoor: [380, 327],
  libSteps: [402, 344],
  northWest: [436, 354],
  north1: [486, 354],
  north2: [538, 350],
  north3: [594, 356],
  north4: [639, 348],
  north5: [682, 329],
  north6: [724, 318],
  northCenter: [786, 306],
  tree1: [797, 279],
  treeDoor: [772, 250],
  north7: [833, 321],
  north8: [877, 331],
  north9: [922, 349],
  northEast: [961, 353],
  workshop1: [1002, 343],
  workshop2: [1035, 328],
  workshopDoor: [1084, 311],
  east1: [988, 380],
  east2: [1023, 401],
  east3: [1050, 425],
  east4: [1057, 449],
  east5: [1030, 486],
  east6: [991, 511],
  east7: [963, 533],
  eastEnd: [942, 565],
  eastLink1: [919, 589],
  eastLink2: [885, 605],
  eastLink3: [855, 620],
  eastLink4: [831, 640],
  west1: [413, 391],
  west2: [388, 422],
  west3: [375, 453],
  west4: [411, 475],
  west5: [455, 489],
  west6: [482, 515],
  west7: [469, 546],
  west8: [448, 581],
  west9: [453, 610],
  west10: [468, 638],
  west11: [469, 662],
  west12: [492, 687],
  southWest: [500, 707],
  studio1: [452, 717],
  studio2: [405, 712],
  studio3: [363, 705],
  studio4: [334, 695],
  studioDoor: [295, 676],
  south1: [541, 729],
  south2: [587, 730],
  south3: [629, 718],
  spawn: [672, 711],
  south4: [716, 695],
  south5: [758, 678],
  bridgeLeft: [803, 662],
  bridge1: [836, 654],
  bridge2: [873, 646],
  bridge3: [907, 654],
  bridge4: [941, 674],
  bridgeRight: [980, 698],
  garden1: [1019, 719],
  garden2: [1064, 721],
  garden3: [1108, 720],
  garden4: [1154, 708],
  garden5: [1182, 693],
  gardenDoor: [1217, 678],
  bottom1: [528, 757],
  bottom2: [505, 782],
  bottom3: [541, 817],
  bottom4: [564, 847],
  bottom5: [542, 877],
  bottomEnd: [509, 895],
} as const;
const chains = [
  [
    'libDoor',
    'libSteps',
    'northWest',
    'north1',
    'north2',
    'north3',
    'north4',
    'north5',
    'north6',
    'northCenter',
    'north7',
    'north8',
    'north9',
    'northEast',
    'workshop1',
    'workshop2',
    'workshopDoor',
  ],
  ['treeDoor', 'tree1', 'northCenter'],
  [
    'northEast',
    'east1',
    'east2',
    'east3',
    'east4',
    'east5',
    'east6',
    'east7',
    'eastEnd',
    'eastLink1',
    'eastLink2',
    'eastLink3',
    'eastLink4',
    'bridgeLeft',
  ],
  [
    'northWest',
    'west1',
    'west2',
    'west3',
    'west4',
    'west5',
    'west6',
    'west7',
    'west8',
    'west9',
    'west10',
    'west11',
    'west12',
    'southWest',
  ],
  ['studioDoor', 'studio4', 'studio3', 'studio2', 'studio1', 'southWest'],
  [
    'southWest',
    'south1',
    'south2',
    'south3',
    'spawn',
    'south4',
    'south5',
    'bridgeLeft',
    'bridge1',
    'bridge2',
    'bridge3',
    'bridge4',
    'bridgeRight',
    'garden1',
    'garden2',
    'garden3',
    'garden4',
    'garden5',
    'gardenDoor',
  ],
  ['south1', 'bottom1', 'bottom2', 'bottom3', 'bottom4', 'bottom5', 'bottomEnd'],
] as const;

export type VillageNode = keyof typeof villagePoints;
export type Vector = readonly [number, number];
export interface VillageEdge {
  a: VillageNode;
  b: VillageNode;
  length: number;
  dx: number;
  dy: number;
}
export interface VillagePosition {
  edge: VillageEdge;
  t: number;
}
export interface WalkStep {
  edge: VillageEdge;
  from: number;
  to: number;
}

export const villageEdges: VillageEdge[] = [];
const graph = new Map<VillageNode, VillageEdge[]>();
for (const chain of chains) {
  for (let index = 1; index < chain.length; index++) {
    const a = chain[index - 1],
      b = chain[index];
    const dx = villagePoints[b][0] - villagePoints[a][0],
      dy = villagePoints[b][1] - villagePoints[a][1];
    const edge = { a, b, dx, dy, length: Math.hypot(dx, dy) };
    villageEdges.push(edge);
    for (const node of [a, b]) {
      const neighbors = graph.get(node) ?? [];
      neighbors.push(edge);
      graph.set(node, neighbors);
    }
  }
}
export const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
export function nodePosition(node: VillageNode): VillagePosition {
  const edge = graph.get(node)![0];
  return { edge, t: edge.a === node ? 0 : 1 };
}
export function coordinates({ edge, t }: VillagePosition): Vector {
  return [villagePoints[edge.a][0] + edge.dx * t, villagePoints[edge.a][1] + edge.dy * t];
}
export function nearestPath(x: number, y: number) {
  let best: (VillagePosition & { distance: number }) | undefined;
  for (const edge of villageEdges) {
    const [ax, ay] = villagePoints[edge.a];
    const t = clamp(((x - ax) * edge.dx + (y - ay) * edge.dy) / edge.length ** 2, 0, 1);
    const [px, py] = coordinates({ edge, t });
    const distance = Math.hypot(x - px, y - py);
    if (!best || distance < best.distance) best = { edge, t, distance };
  }
  return best;
}
function shortest(start: VillageNode, end: VillageNode) {
  const pending = new Set(graph.keys());
  const distances = new Map<VillageNode, number>([[start, 0]]);
  const previous = new Map<VillageNode, { node: VillageNode; edge: VillageEdge }>();
  while (pending.size) {
    let node: VillageNode | undefined,
      distance = Infinity;
    for (const candidate of pending) {
      if ((distances.get(candidate) ?? Infinity) < distance) {
        node = candidate;
        distance = distances.get(candidate)!;
      }
    }
    if (!node || node === end) break;
    pending.delete(node);
    for (const edge of graph.get(node) ?? []) {
      const neighbor = edge.a === node ? edge.b : edge.a;
      const cost = distance + edge.length;
      if (pending.has(neighbor) && cost < (distances.get(neighbor) ?? Infinity)) {
        distances.set(neighbor, cost);
        previous.set(neighbor, { node, edge });
      }
    }
  }
  const steps: WalkStep[] = [];
  let current = end;
  while (current !== start) {
    const prior = previous.get(current);
    if (!prior) return { cost: Infinity, steps: [] };
    steps.unshift({
      edge: prior.edge,
      from: prior.edge.a === prior.node ? 0 : 1,
      to: prior.edge.a === current ? 0 : 1,
    });
    current = prior.node;
  }
  return { cost: distances.get(end) ?? Infinity, steps };
}
export function planRoute(start: VillagePosition, target: VillagePosition): WalkStep[] {
  let best =
    start.edge === target.edge
      ? {
          cost: Math.abs(start.t - target.t) * start.edge.length,
          steps: [{ edge: start.edge, from: start.t, to: target.t }],
        }
      : { cost: Infinity, steps: [] as WalkStep[] };
  for (const from of [0, 1])
    for (const to of [0, 1]) {
      const middle = shortest(from ? start.edge.b : start.edge.a, to ? target.edge.b : target.edge.a);
      const cost =
        Math.abs(from - start.t) * start.edge.length + middle.cost + Math.abs(target.t - to) * target.edge.length;
      if (cost < best.cost)
        best = {
          cost,
          steps: [
            { edge: start.edge, from: start.t, to: from },
            ...middle.steps,
            { edge: target.edge, from: to, to: target.t },
          ],
        };
    }
  return best.steps.filter(step => Math.abs(step.from - step.to) > 1e-7);
}
export function advanceRoute(position: VillagePosition, steps: readonly WalkStep[], remaining: number) {
  let current = position;
  let index = 0;
  for (; index < steps.length && remaining > 0; index++) {
    const step = steps[index];
    const length = Math.abs(step.to - step.from) * step.edge.length;
    if (remaining < length) {
      const t = step.from + ((step.to - step.from) * remaining) / length;
      current = { edge: step.edge, t };
      return { position: current, steps: [{ ...step, from: t }, ...steps.slice(index + 1)] };
    }
    current = { edge: step.edge, t: step.to };
    remaining -= length;
  }
  return { position: current, steps: steps.slice(index) };
}
export function advanceDirection(position: VillagePosition, direction: Vector, distance: number): VillagePosition {
  let current = position;
  while (distance > 0.0001) {
    const { edge, t } = current;
    if (t > 1e-7 && t < 1 - 1e-7) {
      const dot = (edge.dx * direction[0] + edge.dy * direction[1]) / edge.length;
      if (Math.abs(dot) < 0.12) break;
      const to = dot > 0 ? 1 : 0;
      const length = Math.abs(to - t) * edge.length;
      const travel = Math.min(distance, length);
      current = { edge, t: clamp(t + (Math.sign(dot) * travel) / edge.length, 0, 1) };
      distance -= travel;
    } else {
      const node = t < 0.5 ? edge.a : edge.b;
      let best: WalkStep | undefined,
        score = 0.12;
      for (const next of graph.get(node) ?? []) {
        const forward = next.a === node ? 1 : -1;
        const dot = (forward * (next.dx * direction[0] + next.dy * direction[1])) / next.length;
        if (dot > score) {
          score = dot;
          best = { edge: next, from: forward === 1 ? 0 : 1, to: forward === 1 ? 1 : 0 };
        }
      }
      if (!best) break;
      const travel = Math.min(distance, best.edge.length);
      current = { edge: best.edge, t: best.from + ((best.to - best.from) * travel) / best.edge.length };
      distance -= travel;
    }
  }
  return current;
}
