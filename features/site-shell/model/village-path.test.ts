import { describe, expect, it } from 'vitest';
import {
  advanceDirection,
  advanceRoute,
  coordinates,
  nearestPath,
  nodePosition,
  planRoute,
  villageEdges,
  villagePoints,
} from './village-path';
import { getVillageDestinations } from './village-destinations';

describe('village path navigation', () => {
  it('connects every destination to the spawn using continuous path segments', () => {
    const destinations = getVillageDestinations(['audio'], true);
    for (const destination of destinations) {
      let position = nodePosition('spawn');
      let steps = planRoute(position, nodePosition(destination.node));
      expect(steps.length).toBeGreaterThan(0);
      for (const step of steps) expect(villageEdges).toContain(step.edge);
      for (let frame = 0; steps.length && frame < 2000; frame++) {
        const result = advanceRoute(position, steps, 7);
        position = result.position;
        steps = result.steps;
        expect(position.t).toBeGreaterThanOrEqual(0);
        expect(position.t).toBeLessThanOrEqual(1);
        expect(nearestPath(...coordinates(position))?.distance).toBeLessThan(0.0001);
      }
      expect(steps).toHaveLength(0);
      const actual = coordinates(position),
        expected = villagePoints[destination.node];
      expect(actual[0]).toBeCloseTo(expected[0]);
      expect(actual[1]).toBeCloseTo(expected[1]);
    }
  });
  it('routes from an arbitrary point of an edge without teleporting', () => {
    const origin = { edge: villageEdges[12], t: 0.37 };
    const target = { edge: villageEdges[31], t: 0.66 };
    const steps = planRoute(origin, target);
    expect(coordinates({ edge: steps[0].edge, t: steps[0].from })).toEqual(coordinates(origin));
    const result = advanceRoute(origin, steps, 100000);
    expect(coordinates(result.position)).toEqual(coordinates(target));
    expect(result.steps).toHaveLength(0);
  });
  it('constrains keyboard movement to roads and prevents dead-end overflow', () => {
    let position = nodePosition('spawn');
    for (const direction of [
      [1, 0],
      [0, -1],
      [-1, 0],
      [0, 1],
    ] as const) {
      for (let i = 0; i < 150; i++) {
        position = advanceDirection(position, direction, 4);
        expect(nearestPath(...coordinates(position))?.distance).toBeLessThan(0.0001);
      }
    }
    expect(nearestPath(675, 520)?.distance).toBeGreaterThan(42);
  });
  it('preserves actual archive routes and publication availability', () => {
    expect(getVillageDestinations(['audio'], true).map(d => d.href)).toEqual([
      '/posts',
      '/series',
      '/tags/audio',
      '/til',
      '/',
    ]);
    expect(getVillageDestinations([], false).map(d => d.href)).toEqual([
      '/posts',
      '/series',
      '/search?q=audio',
      '/#study-calendar',
      '/',
    ]);
  });
});
