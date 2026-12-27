'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useEffectEvent, useRef, type MouseEvent } from 'react';
import type { VillageDestination } from '../../model/village-destinations';
import { createVillageWalkController } from './village-walk-controller';
import styles from './village-scene.module.css';

interface VillageSceneProps {
  destinations: VillageDestination[];
  windowOpen: boolean;
  home: boolean;
  onWalkStart: () => void;
  onArrival: (href: string) => void;
}

export function VillageScene({ destinations, windowOpen, home, onWalkStart, onArrival }: VillageSceneProps) {
  const viewport = useRef<HTMLDivElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const player = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const marker = useRef<HTMLDivElement>(null);
  const entryHint = useRef<HTMLDivElement>(null);
  const controller = useRef<ReturnType<typeof createVillageWalkController> | null>(null);
  const start = useEffectEvent(onWalkStart);
  const arrive = useEffectEvent(onArrival);
  const canWalk = useEffectEvent(() => !windowOpen || (home && !document.activeElement?.closest('main')));
  useEffect(() => {
    if (
      !viewport.current ||
      !scene.current ||
      !player.current ||
      !canvas.current ||
      !marker.current ||
      !entryHint.current
    )
      return;
    const instance = createVillageWalkController({
      viewport: viewport.current,
      scene: scene.current,
      player: player.current,
      canvas: canvas.current,
      marker: marker.current,
      entryHint: entryHint.current,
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
    <div className={styles.viewport} ref={viewport} tabIndex={-1} aria-label="도트 마을, 방향키로 이동">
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
        {destinations.map(destination => (
          <Link
            key={destination.id}
            href={destination.href}
            onClick={event => visit(event, destination)}
            className={styles.landmark}
            style={{ left: `${destination.labelPosition[0]}%`, top: `${destination.labelPosition[1]}%` }}
            data-destination={destination.id}
          >
            <span aria-hidden="true">{destination.icon}</span>
            {destination.label}
          </Link>
        ))}
        <div ref={marker} className={styles.marker} hidden aria-hidden="true" />
        <div ref={player} className={styles.player} aria-hidden="true" data-village-player>
          <canvas ref={canvas} width={24} height={24} />
        </div>
      </div>
      {!windowOpen && (
        <nav className={styles.mobileDestinations} aria-label="마을 이동">
          {destinations.map(destination => (
            <Link key={destination.id} href={destination.href} onClick={event => visit(event, destination)}>
              {destination.label}
            </Link>
          ))}
        </nav>
      )}
      {!windowOpen && (
        <div className={styles.hint}>
          <span className={styles.keyboardHint}>방향키 또는 </span>돌길 선택으로 이동
        </div>
      )}
      <div ref={entryHint} hidden className={styles.entryHint}>
        Enter · 입장
      </div>
    </div>
  );
}
