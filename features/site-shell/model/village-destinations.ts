import type { VillageNode } from './village-path';

export interface VillageDestination {
  id: string;
  label: string;
  icon: string;
  href: string;
  node: VillageNode;
  labelPosition: readonly [number, number];
  area: readonly [number, number, number, number];
}

export function getVillageDestinations(tags: string[], tilEnabled: boolean): VillageDestination[] {
  return [
    {
      id: 'library',
      label: '개발 도서관',
      icon: '▤',
      href: '/posts',
      node: 'libDoor',
      labelPosition: [23, 38],
      area: [40, 75, 465, 315],
    },
    {
      id: 'workshop',
      label: '발명가의 공방',
      icon: '✧',
      href: '/series',
      node: 'workshopDoor',
      labelPosition: [76, 37],
      area: [950, 35, 1428, 308],
    },
    {
      id: 'studio',
      label: '음악 작업실',
      icon: '♪',
      href: tags.includes('audio') ? '/tags/audio' : '/search?q=audio',
      node: 'studioDoor',
      labelPosition: [17, 77],
      area: [42, 374, 370, 680],
    },
    {
      id: 'garden',
      label: '사유의 정원',
      icon: '✿',
      href: tilEnabled ? '/til' : '/#study-calendar',
      node: 'gardenDoor',
      labelPosition: [86, 76],
      area: [1090, 345, 1438, 663],
    },
    {
      id: 'home',
      label: '토끼굴',
      icon: '⌂',
      href: '/',
      node: 'treeDoor',
      labelPosition: [54, 26],
      area: [708, 161, 818, 257],
    },
  ];
}
