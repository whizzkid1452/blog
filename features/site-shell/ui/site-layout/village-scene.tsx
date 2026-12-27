'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useEffectEvent, useImperativeHandle, useRef, type MouseEvent, type Ref } from 'react';
import type { VillageDestination } from '../../model/village-destinations';
import { WORLD_HEIGHT, WORLD_WIDTH } from '../../model/village-path';
import { createVillageWalkController } from './village-walk-controller';
import styles from './village-scene.module.css';

export interface VillageSceneHandle {
  visit: (destination: VillageDestination) => boolean;
  cancel: () => void;
  focus: () => void;
}
interface VillageSceneProps {
  ref?: Ref<VillageSceneHandle>;
  destinations: VillageDestination[];
  windowOpen: boolean;
  home: boolean;
  onWalkStart: () => void;
  onArrival: (href: string) => void;
}

export function VillageScene({ ref, destinations, windowOpen, home, onWalkStart, onArrival }: VillageSceneProps) {
  const viewport = useRef<HTMLDivElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const player = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const marker = useRef<HTMLDivElement>(null);
  const controller = useRef<ReturnType<typeof createVillageWalkController> | null>(null);
  const start = useEffectEvent(onWalkStart);
  const arrive = useEffectEvent(onArrival);
  const canWalk = useEffectEvent(() => !windowOpen || (home && !document.activeElement?.closest('main')));
  useImperativeHandle(
    ref,
    () => ({
      visit(destination) {
        if (!controller.current) return false;
        controller.current.visit(destination);
        return true;
      },
      cancel() {
        controller.current?.cancel();
      },
      focus() {
        viewport.current?.focus({ preventScroll: true });
      },
    }),
    []
  );
  useEffect(() => {
    if (!viewport.current || !scene.current || !player.current || !canvas.current || !marker.current) return;
    const instance = createVillageWalkController({
      viewport: viewport.current,
      scene: scene.current,
      player: player.current,
      canvas: canvas.current,
      marker: marker.current,
      destinations,
      onStart: () => start(),
      onArrival: href => arrive(href),
      canUseKeyboard: () => canWalk(),
    });
    controller.current = instance;
    return () => {
      instance.destroy();
      controller.current = null;
    };
  }, [destinations]);
  useEffect(() => {
    if (windowOpen) controller.current?.cancel();
  }, [windowOpen]);

  function visit(event: MouseEvent<HTMLAnchorElement>, destination: VillageDestination) {
    if (!controller.current || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    event.preventDefault();
    controller.current.visit(destination);
  }

  return (
    <div
      className={styles.viewport}
      ref={viewport}
      tabIndex={-1}
      aria-label="도트 마을, 방향키로 이동"
      data-window-open={windowOpen}
    >
      <div className={styles.scene} ref={scene}>
        <Image
          className={styles.sceneImage}
          src="/images/soundland-village.webp"
          alt=""
          fill
          sizes="100vw"
          unoptimized
          preload
          draggable={false}
        />
        {destinations.map(destination => {
          const [left, top, right, bottom] = destination.area;
          const [labelX, labelY] = destination.labelPosition;
          return (
            <Link
              key={destination.id}
              href={destination.href}
              aria-label={destination.label}
              onClick={event => visit(event, destination)}
              className={styles.landmark}
              style={{
                left: `${(left / WORLD_WIDTH) * 100}%`,
                top: `${(top / WORLD_HEIGHT) * 100}%`,
                width: `${((right - left) / WORLD_WIDTH) * 100}%`,
                height: `${((bottom - top) / WORLD_HEIGHT) * 100}%`,
              }}
              data-destination={destination.id}
            >
              <span
                className={styles.landmarkLabel}
                style={{
                  left: `${(((labelX * WORLD_WIDTH) / 100 - left) / (right - left)) * 100}%`,
                  top: `${(((labelY * WORLD_HEIGHT) / 100 - top) / (bottom - top)) * 100}%`,
                }}
                aria-hidden="true"
              >
                {destination.label}
                <span className={styles.entryHint}>
                  <span className={styles.keyboardHint}>Enter · </span>입장
                </span>
              </span>
            </Link>
          );
        })}
        <div ref={marker} className={styles.marker} hidden aria-hidden="true" />
        <div ref={player} className={styles.player} aria-hidden="true" data-village-player>
          <canvas ref={canvas} width={24} height={24} />
        </div>
      </div>
    </div>
  );
}
